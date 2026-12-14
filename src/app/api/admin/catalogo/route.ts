import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getActiveOffers } from "@/lib/offers";
import { buildCatalogPdf, type CatalogFormat, type BookletSide } from "@/lib/catalog-pdf";

// GET: gera (ou reaproveita, se gerado há pouco tempo) o catálogo em PDF
// com todas as ofertas ativas do site, pra baixar pelo painel /admin.
//
// Gerar do zero baixa a foto de cada produto (rede externa) e monta um PDF
// de várias dezenas de páginas — caro demais pra fazer em TODO clique.
// Por isso guardamos o resultado no Redis por CACHE_TTL_SECONDS: um clique
// logo depois de outro reaproveita o mesmo arquivo, e passado esse tempo
// (ou se alguém mandar ?forcar=1) gera de novo já com preços/produtos
// atualizados — não precisa decidir "quando atualizar o catálogo", ele se
// atualiza sozinho na próxima vez que alguém baixar depois do prazo.
// 120s pra dar folga: o orçamento de busca de fotos (ver catalog-pdf.tsx)
// sozinho já pode chegar perto de 45s com +400 produtos, sobrando tempo
// pra montar o PDF. Só tem efeito se o plano do Vercel permitir — no
// plano Hobby o limite real é 10s fixo, sem jeito de aumentar por código.
export const maxDuration = 120;

const CACHE_TTL_SECONDS = 20 * 60; // 20 minutos
// O "v3" no nome da chave é de propósito: toda vez que o layout do PDF
// mudar de um jeito visual (não só preço/produto), bump nesse sufixo —
// assim ninguém baixa, por até 20 minutos, um catálogo com o layout
// antigo que ficou cacheado de antes do ajuste.
// v7: corrigido o motivo real das fotos sumirem (conversão pra JPEG — ver
// catalog-pdf.tsx) e um vazamento visual na capa do livreto; bump pra
// garantir que ninguém baixe, pelos próximos 20 minutos, um PDF cacheado de
// antes dessas duas correções.
// v8: catálogo/livreto não leva mais produto do Magalu (ver catalog-pdf.tsx)
// — bump pra ninguém baixar, pelos próximos 20 minutos, uma versão
// cacheada de antes dessa mudança.
// v9: páginas do livreto que sobravam espaço em branco agora preenchem
// com cards de info/publicidade (ver catalog-pdf.tsx) — bump de cache.
const REDIS_KEY = "catalogo:pdf-base64:v9";
const REDIS_META_KEY = "catalogo:pdf-gerado-em";

function nomeArquivo(format: CatalogFormat, bookletSide: BookletSide): string {
  if (format !== "livreto") return "clickbaixo-catalogo.pdf";
  if (bookletSide === "frente") return "clickbaixo-livreto-PASSO-1-frentes.pdf";
  if (bookletSide === "verso") return "clickbaixo-livreto-PASSO-2-versos.pdf";
  return "clickbaixo-catalogo-livreto.pdf";
}

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

// Tamanho máximo de PDF que tentamos guardar no Redis — o plano gratuito
// da Upstash recusa valores grandes demais. Acima disso, simplesmente não
// cacheia (cada download gera de novo) em vez de deixar o kv.set() falhar
// e derrubar a resposta mesmo com o PDF já pronto na mão.
const MAX_CACHEABLE_BYTES = 4_000_000;

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const forcar = req.nextUrl.searchParams.get("forcar") === "1";
  const semFotos = req.nextUrl.searchParams.get("fotos") === "0";
  // "livreto" = formato A5 pra imprimir e grampear no meio (pedido do
  // usuário em 2026-12-11); qualquer outro valor (ou ausência) = "normal"
  // (A4, pra WhatsApp/digital).
  const format: CatalogFormat =
    req.nextUrl.searchParams.get("formato") === "livreto" ? "livreto" : "normal";
  // Pedido do usuário em 2026-12-14: poder baixar o livreto em 2 etapas
  // separadas — todas as frentes primeiro (imprime tudo, uma pilha só),
  // depois vira a pilha inteira e imprime todos os versos — em vez de
  // confiar que a impressora alterna frente/verso sozinha. "ambos" (padrão)
  // é o PDF único alternado de sempre, pra quem usa duplex automático.
  const ladoParam = req.nextUrl.searchParams.get("lado");
  const bookletSide: BookletSide =
    ladoParam === "frente" ? "frente" : ladoParam === "verso" ? "verso" : "ambos";
  const kv = getClient();
  // Cada combinação formato × com/sem-fotos × lado tem sua própria chave de
  // cache, senão um pedido de um tipo sobrescreveria o cache de outro
  // pro próximo download.
  const cacheKey = `${REDIS_KEY}:${format}${semFotos ? ":sem-fotos" : ""}${
    bookletSide !== "ambos" ? `:${bookletSide}` : ""
  }`;

  if (!forcar && kv) {
    try {
      const cached = await kv.get<string>(cacheKey);
      if (cached) {
        const buffer = Buffer.from(cached, "base64");
        const filename = nomeArquivo(format, bookletSide);
        return new NextResponse(buffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename}"`,
          },
        });
      }
    } catch (err) {
      // Falha ao ler o cache não pode impedir de gerar o catálogo na hora —
      // só segue como se não tivesse cache.
      console.error("[catalogo] falha ao ler cache do Redis:", err);
    }
  }

  let pdfBuffer: Buffer;
  let imageStatsHeader: string | null = null;
  try {
    const offers = await getActiveOffers();
    const result = await buildCatalogPdf(offers, {
      includeImages: !semFotos,
      format,
      bookletSide,
    });
    pdfBuffer = result.buffer;
    if (result.imageStats) {
      imageStatsHeader = `${result.imageStats.ok}/${result.imageStats.total}`;
    }
  } catch (err) {
    console.error("[catalogo] falha ao montar o PDF:", err);
    return NextResponse.json(
      { error: "Não consegui montar o catálogo agora." },
      { status: 500 }
    );
  }

  if (kv && pdfBuffer.length <= MAX_CACHEABLE_BYTES) {
    try {
      await kv.set(cacheKey, pdfBuffer.toString("base64"), { ex: CACHE_TTL_SECONDS });
      await kv.set(REDIS_META_KEY, new Date().toISOString(), { ex: CACHE_TTL_SECONDS });
    } catch (err) {
      // O PDF já está pronto — uma falha ao salvar no cache não pode
      // impedir de entregar o arquivo que já foi gerado com sucesso.
      console.error("[catalogo] falha ao salvar cache no Redis:", err);
    }
  }

  const filename = nomeArquivo(format, bookletSide);
  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      // Quantas fotos vieram de verdade (ok/total) — só existe quando o PDF
      // foi gerado agora (não veio do cache); o painel /admin usa isso pra
      // avisar o usuário quando muitas fotos falharam, em vez de deixar
      // ele descobrir isso sozinho olhando o PDF.
      ...(imageStatsHeader ? { "X-Catalogo-Fotos": imageStatsHeader } : {}),
    },
  });
}
