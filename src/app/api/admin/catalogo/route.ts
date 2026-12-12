import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getActiveOffers } from "@/lib/offers";
import { buildCatalogPdf } from "@/lib/catalog-pdf";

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
export const maxDuration = 60;

const CACHE_TTL_SECONDS = 20 * 60; // 20 minutos
// O "v2" no nome da chave é de propósito: toda vez que o layout do PDF
// mudar de um jeito visual (não só preço/produto), bump nesse sufixo —
// assim ninguém baixa, por até 20 minutos, um catálogo com o layout
// antigo que ficou cacheado de antes do ajuste.
const REDIS_KEY = "catalogo:pdf-base64:v2";
const REDIS_META_KEY = "catalogo:pdf-gerado-em";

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
  const kv = getClient();
  // A versão sem fotos nunca usa nem grava no cache de catálogo completo —
  // senão um pedido rápido "sem fotos" poderia sobrescrever o cache da
  // versão com fotos (ou vice-versa) pro próximo download.
  const cacheKey = semFotos ? `${REDIS_KEY}:sem-fotos` : REDIS_KEY;

  if (!forcar && kv) {
    try {
      const cached = await kv.get<string>(cacheKey);
      if (cached) {
        const buffer = Buffer.from(cached, "base64");
        return new NextResponse(buffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="clickbaixo-catalogo.pdf"`,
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
  try {
    const offers = await getActiveOffers();
    pdfBuffer = await buildCatalogPdf(offers, { includeImages: !semFotos });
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

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="clickbaixo-catalogo.pdf"`,
    },
  });
}
