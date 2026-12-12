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
const REDIS_KEY = "catalogo:pdf-base64";
const REDIS_META_KEY = "catalogo:pdf-gerado-em";

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const forcar = req.nextUrl.searchParams.get("forcar") === "1";
  const kv = getClient();

  if (!forcar && kv) {
    const cached = await kv.get<string>(REDIS_KEY);
    if (cached) {
      const buffer = Buffer.from(cached, "base64");
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="clickbaixo-catalogo.pdf"`,
        },
      });
    }
  }

  const offers = await getActiveOffers();
  const pdfBuffer = await buildCatalogPdf(offers);

  if (kv) {
    await kv.set(REDIS_KEY, pdfBuffer.toString("base64"), { ex: CACHE_TTL_SECONDS });
    await kv.set(REDIS_META_KEY, new Date().toISOString(), { ex: CACHE_TTL_SECONDS });
  }

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="clickbaixo-catalogo.pdf"`,
    },
  });
}
