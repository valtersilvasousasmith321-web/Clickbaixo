import { Redis } from "@upstash/redis";

// Estatísticas de visitas e cliques (pro painel /admin).
//
// Guardamos num banco Redis (Upstash, instalado pelo Marketplace da Vercel)
// porque o sistema de arquivos do deploy na Vercel é efêmero — um contador
// salvo em arquivo .json "zera" sozinho a qualquer momento. O Redis é o
// banquinho que dá durabilidade de verdade pra esses números.
//
// Enquanto o banco não estiver conectado (variáveis de ambiente ausentes),
// as funções abaixo não quebram o site — só não guardam nada, e o painel
// mostra um aviso pra conectar o banco.

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function isStatsConfigured(): boolean {
  return getClient() !== null;
}

/** Normaliza o referrer (document.referrer) num rótulo curto e legível. */
export function labelReferrer(referrer: string | null | undefined): string {
  if (!referrer) return "Direto / desconhecido";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host.includes("google.")) return "Google";
    if (host.includes("instagram.")) return "Instagram";
    if (host.includes("facebook.") || host.includes("fb.")) return "Facebook";
    if (host.includes("whatsapp.") || host.includes("wa.me")) return "WhatsApp";
    if (host.includes("tiktok.")) return "TikTok";
    if (host.includes("t.co") || host.includes("twitter.") || host.includes("x.com"))
      return "Twitter/X";
    return host;
  } catch {
    return "Direto / desconhecido";
  }
}

const today = () => new Date().toISOString().slice(0, 10); // YYYY-MM-DD

export async function trackView(referrerLabel: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await Promise.all([
    kv.incr("stats:views:total"),
    kv.incr(`stats:views:day:${today()}`),
    kv.hincrby("stats:views:referrers", referrerLabel, 1),
  ]);
}

export async function trackClick(offerId: string, offerTitle: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await Promise.all([
    kv.incr("stats:clicks:total"),
    kv.incr(`stats:clicks:day:${today()}`),
    kv.hincrby("stats:clicks:by-offer", offerId, 1),
    // guarda o título mais recente pra exibir no painel sem precisar cruzar com offers.json
    kv.hset("stats:offer-titles", { [offerId]: offerTitle }),
  ]);
}

/**
 * Cliques por oferta — usado na página principal pra mostrar "já conferido
 * por X pessoas" em ofertas com bastante clique (reaproveita o mesmo dado
 * que já alimenta o ranking do painel /admin, sem nenhuma gravação nova).
 */
export async function getClickCounts(): Promise<Record<string, number>> {
  const kv = getClient();
  if (!kv) return {};
  const raw = await kv.hgetall<Record<string, number>>("stats:clicks:by-offer");
  if (!raw) return {};
  return Object.fromEntries(
    Object.entries(raw).map(([id, count]) => [id, Number(count)])
  );
}

export interface StatsSummary {
  configured: boolean;
  totalViews: number;
  totalClicks: number;
  viewsToday: number;
  clicksToday: number;
  topReferrers: { label: string; count: number }[];
  topOffers: { id: string; title: string; count: number }[];
}

export async function getStatsSummary(): Promise<StatsSummary> {
  const kv = getClient();
  if (!kv) {
    return {
      configured: false,
      totalViews: 0,
      totalClicks: 0,
      viewsToday: 0,
      clicksToday: 0,
      topReferrers: [],
      topOffers: [],
    };
  }

  const [totalViews, totalClicks, viewsToday, clicksToday, referrers, clicksByOffer, offerTitles] =
    await Promise.all([
      kv.get<number>("stats:views:total"),
      kv.get<number>("stats:clicks:total"),
      kv.get<number>(`stats:views:day:${today()}`),
      kv.get<number>(`stats:clicks:day:${today()}`),
      kv.hgetall<Record<string, number>>("stats:views:referrers"),
      kv.hgetall<Record<string, number>>("stats:clicks:by-offer"),
      kv.hgetall<Record<string, string>>("stats:offer-titles"),
    ]);

  const topReferrers = Object.entries(referrers ?? {})
    .map(([label, count]) => ({ label, count: Number(count) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topOffers = Object.entries(clicksByOffer ?? {})
    .map(([id, count]) => ({
      id,
      title: offerTitles?.[id] ?? "(oferta removida)",
      count: Number(count),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    configured: true,
    totalViews: totalViews ?? 0,
    totalClicks: totalClicks ?? 0,
    viewsToday: viewsToday ?? 0,
    clicksToday: clicksToday ?? 0,
    topReferrers,
    topOffers,
  };
}
