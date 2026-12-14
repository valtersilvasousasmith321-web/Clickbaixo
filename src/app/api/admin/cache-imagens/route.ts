import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getActiveOffers } from "@/lib/offers";
import { fetchImageDataUri } from "@/lib/catalog-pdf";
import { getCachedImages } from "@/lib/image-cache";

// Pré-carrega as fotos dos produtos pro cache persistente (Redis, ver
// src/lib/image-cache.ts), ALGUMAS DE CADA VEZ — nunca todas de uma vez.
//
// Por quê um endpoint separado em vez de só baixar tudo na hora de montar o
// catálogo (que já existia): buscar a foto de centenas de produtos de uma
// vez é exatamente o que vinha falhando — ou a rede do parceiro é lenta/
// bloqueia, ou (no plano Hobby da Vercel) o tempo real que a função tem pra
// rodar é bem menor do que parece no código. Em vez de tentar tudo de
// supetão e torcer, este endpoint processa só um punhado de fotos por
// chamada (rápido, sempre dentro do tempo, sempre seguro) e devolve o que
// ainda falta — o painel /admin chama em loop, mostrando o progresso, até
// terminar. Depois de rodar até o fim uma vez, montar o catálogo (com ou
// sem "forçar") não depende mais de buscar nada ao vivo: já está tudo no
// Redis.
export const maxDuration = 60;

const BATCH_SIZE = 10;
// Timeout mais curto que o do catálogo normal (5s) — aqui cada chamada
// processa várias fotos em paralelo e PRECISA terminar rápido pra nunca
// chegar perto do limite de tempo da função; uma foto que não respondeu
// em poucos segundos entra na próxima rodada do "forçar de novo" do
// usuário de qualquer forma.
const PER_ATTEMPT_TIMEOUT_MS = 2500;

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const cursor = Number(req.nextUrl.searchParams.get("cursor") ?? "0") || 0;

  let offers;
  try {
    offers = await getActiveOffers();
  } catch (err) {
    console.error("[cache-imagens] falha ao carregar ofertas:", err);
    return NextResponse.json({ error: "Não consegui carregar as ofertas." }, { status: 500 });
  }

  const unique = Array.from(new Set(offers.map((o) => o.imageUrl).filter(Boolean)));
  const total = unique.length;

  if (cursor >= total) {
    return NextResponse.json({ total, processed: 0, ok: 0, nextCursor: total, done: true });
  }

  const slice = unique.slice(cursor, cursor + BATCH_SIZE);

  // Pula de cara quem já está no cache (não gasta tempo/tentativa de rede
  // à toa) — útil quando o usuário roda de novo depois de adicionar poucos
  // produtos novos: a maioria das fotos antigas nem precisa ser tocada.
  const already = await getCachedImages(slice);
  const toFetch = slice.filter((u) => !already.get(u));
  let okCount = slice.length - toFetch.length;

  // Pra saber qual produto é cada URL que falhar (não só a URL crua) — o
  // mesmo imageUrl pode se repetir em mais de uma oferta, então pega só o
  // primeiro título pra identificar, é o suficiente pra diagnosticar.
  const titleByUrl = new Map<string, string>();
  for (const o of offers) {
    if (!titleByUrl.has(o.imageUrl)) titleByUrl.set(o.imageUrl, o.title);
  }

  // Motivo de cada falha que sobrar (depois das 3 tentativas dentro de
  // fetchImageDataUri) — devolvido pro painel pra dar pra ver DE VERDADE por
  // que uma foto não veio (status HTTP, tamanho, timeout etc.), em vez de só
  // "falhou" sem explicação.
  const failures: { title: string; reason: string; imageUrl: string }[] = [];

  if (toFetch.length > 0) {
    const settled = await Promise.all(
      toFetch.map(async (u) => {
        const r = await fetchImageDataUri(u, PER_ATTEMPT_TIMEOUT_MS);
        return [u, r] as const;
      })
    );
    for (const [u, r] of settled) {
      if (r.dataUri) {
        okCount += 1;
      } else {
        failures.push({
          title: titleByUrl.get(u) ?? u,
          reason: r.reason ?? "motivo desconhecido",
          imageUrl: u,
        });
      }
    }
  }

  const nextCursor = cursor + slice.length;
  return NextResponse.json({
    total,
    processed: slice.length,
    ok: okCount,
    nextCursor,
    done: nextCursor >= total,
    failures,
  });
}
