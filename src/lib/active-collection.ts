import { COLLECTIONS, CollectionInfo } from "@/lib/collections";
import type { Offer } from "@/lib/offers";

// Decide qual coleção sazonal (ver collections.ts) merece destaque na home
// hoje. As coleções em si não têm janela de data própria — só o motor de
// temas (themes.ts) tem, e só pras datas que são feriado/época (Natal,
// Black Friday, Dia das Crianças...). 12.12 e 11.11 são datas comerciais
// "soltas" (sem feriado associado), então ganham uma janela própria aqui,
// de poucos dias ao redor da data, só pra destacar o período de pico.
//
// Pra adicionar uma coleção nova nessa rotação, basta adicionar uma linha
// no array abaixo com o slug (tem que bater com um slug em COLLECTIONS) e a
// janela de datas — o resto (banner, link) já pega sozinho.
interface DateWindow {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

const ACTIVE_WINDOWS: { slug: string; window: DateWindow }[] = [
  { slug: "black-friday", window: { startMonth: 11, startDay: 20, endMonth: 11, endDay: 30 } },
  { slug: "11-11", window: { startMonth: 11, startDay: 9, endMonth: 11, endDay: 12 } },
  { slug: "dia-das-criancas", window: { startMonth: 10, startDay: 1, endMonth: 10, endDay: 12 } },
  { slug: "12-12", window: { startMonth: 12, startDay: 9, endMonth: 12, endDay: 13 } },
  { slug: "natal", window: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 26 } },
];

function isDateInWindow(month: number, day: number, window: DateWindow): boolean {
  const { startMonth, startDay, endMonth, endDay } = window;
  const start = startMonth * 100 + startDay;
  const end = endMonth * 100 + endDay;
  const current = month * 100 + day;
  if (start <= end) return current >= start && current <= end;
  return current >= start || current <= end; // janela cruza virada de ano
}

// Entre as janelas que batem com hoje, a mais específica/comercial vence
// (ex.: 12.12 durante a janela do Natal) — por isso a ordem do array acima
// importa: datas comerciais curtas primeiro, Natal (janela longa) por
// último, como fallback.
export function getActiveCollectionSlugs(date: Date = new Date()): string[] {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return ACTIVE_WINDOWS.filter((w) => isDateInWindow(month, day, w.window)).map((w) => w.slug);
}

export function getActiveCollectionCandidates(date: Date = new Date()): CollectionInfo[] {
  const slugs = getActiveCollectionSlugs(date);
  return slugs
    .map((slug) => COLLECTIONS.find((c) => c.slug === slug))
    .filter((c): c is CollectionInfo => Boolean(c));
}

// A home só promove uma coleção que já tem produto de verdade cadastrado —
// nunca um link pra uma página vazia (a página /colecao/[slug] dá 404 nesse
// caso, ver src/app/colecao/[slug]/page.tsx). Entre as candidatas da data
// atual, pega a primeira (mais específica, pela ordem de ACTIVE_WINDOWS)
// que já tenha pelo menos 1 oferta marcada com a tag dela.
export function pickActiveCollectionWithOffers(
  offers: Offer[],
  date: Date = new Date()
): { info: CollectionInfo; count: number } | null {
  for (const info of getActiveCollectionCandidates(date)) {
    const count = offers.filter((o) => o.tags?.includes(info.slug)).length;
    if (count > 0) return { info, count };
  }
  return null;
}
