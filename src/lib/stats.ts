import { Redis } from "@upstash/redis";
import { getPartnerName } from "@/lib/partner-name";
import type { Offer } from "@/lib/offers";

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

function labelKnownSource(source: string): string | null {
  const s = source.toLowerCase();
  if (s.includes("whatsapp")) return "WhatsApp";
  if (s.includes("instagram")) return "Instagram";
  if (s.includes("facebook")) return "Facebook";
  if (s.includes("tiktok")) return "TikTok";
  if (s.includes("google")) return "Google";
  if (s.includes("twitter") || s === "x") return "Twitter/X";
  return null;
}

/**
 * Normaliza a origem da visita num rótulo curto e legível pro painel.
 *
 * "explicitSource" é o parâmetro ?origem=... que a gente mesmo cola nos
 * links que o site gera pra compartilhar (botão de compartilhar do
 * OfferCard, por ex.) — tem prioridade sobre o document.referrer porque o
 * app do WhatsApp (e o do Instagram, Facebook etc.) abre links no navegador
 * interno dele, que na maioria das vezes NÃO manda o referrer pro site de
 * destino (não é um bug nosso, é assim em qualquer site). Sem esse
 * parâmetro, uma visita vinda do WhatsApp cai como "Direto/desconhecido"
 * mesmo a gente já sabendo reconhecer "whatsapp.com"/"wa.me" no referrer
 * (que só aparece quando o link é aberto fora do app, ex. copiado e colado
 * direto no Chrome).
 */
export function labelReferrer(
  referrer: string | null | undefined,
  explicitSource?: string | null
): string {
  if (explicitSource) {
    const known = labelKnownSource(explicitSource);
    if (known) return known;
  }
  if (!referrer) return "Direto / desconhecido";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host.includes("wa.me")) return "WhatsApp"; // domínio curto do WhatsApp, não contém "whatsapp"
    const known = labelKnownSource(host);
    if (known) return known;
    return host;
  } catch {
    return "Direto / desconhecido";
  }
}

// Data de "hoje" no horário do Brasil (America/Sao_Paulo), não em UTC.
// Em UTC o dia vira à meia-noite de Greenwich, que no Brasil já é
// madrugada/início de noite do dia anterior (3h ou 4h adiantado) — o
// painel ficaria marcando "hoje" cedo demais e "perdendo" visitas do
// fim do dia real do visitante.
const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }); // YYYY-MM-DD

export async function trackView(referrerLabel: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await Promise.all([
    kv.incr("stats:views:total"),
    kv.incr(`stats:views:day:${today()}`),
    kv.hincrby("stats:views:referrers", referrerLabel, 1),
  ]);
}

/**
 * Registra quando alguém instala o PWA do site (evento "appinstalled" do
 * navegador, disparado só depois que a instalação realmente é concluída —
 * não quando só aparece o botão/banner). "platform" é "android" ou "ios"
 * (o iOS não tem esse evento nativo, então o próprio componente do banner
 * manda esse valor quando detecta que a pessoa seguiu o passo a passo
 * manual de "Adicionar à Tela de Início").
 */
export async function trackInstall(platform: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await Promise.all([
    kv.incr("stats:installs:total"),
    kv.incr(`stats:installs:day:${today()}`),
    kv.hincrby("stats:installs:by-platform", platform, 1),
  ]);
}

/**
 * Nome da loja/parceiro pra quem o clique foi, pro painel mostrar "quantos
 * cliques foram pra Amazon, quantos pro Mercado Livre" etc. Reaproveita o
 * mesmo detector de domínio que já usamos pra rotular o botão "Ver oferta
 * na Amazon/no Mercado Livre/..." (src/lib/partner-name.ts), só com os
 * casos de produto próprio e marketplace tratados à parte — esses não têm
 * link de afiliado de loja nenhuma.
 */
export function labelStore(
  offer: Pick<Offer, "affiliateUrl" | "isOwnProduct" | "marketplaceProductId">
): string {
  if (offer.marketplaceProductId) return "Marketplace Clickbaixo";
  if (offer.isOwnProduct) return "Produto próprio (WhatsApp)";
  return getPartnerName(offer.affiliateUrl);
}

export async function trackClick(
  offerId: string,
  offerTitle: string,
  store?: string
): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await Promise.all([
    kv.incr("stats:clicks:total"),
    kv.incr(`stats:clicks:day:${today()}`),
    kv.hincrby("stats:clicks:by-offer", offerId, 1),
    // guarda o título mais recente pra exibir no painel sem precisar cruzar com offers.json
    kv.hset("stats:offer-titles", { [offerId]: offerTitle }),
    ...(store ? [kv.hincrby("stats:clicks:by-store", store, 1)] : []),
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
  totalInstalls: number;
  installsToday: number;
  installsByPlatform: { platform: string; count: number }[];
  topReferrers: { label: string; count: number }[];
  topOffers: { id: string; title: string; count: number }[];
  clicksByStore: { store: string; count: number }[];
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
      totalInstalls: 0,
      installsToday: 0,
      installsByPlatform: [],
      topReferrers: [],
      topOffers: [],
      clicksByStore: [],
    };
  }

  const [
    totalViews,
    totalClicks,
    viewsToday,
    clicksToday,
    totalInstalls,
    installsToday,
    installsByPlatformRaw,
    referrers,
    clicksByOffer,
    offerTitles,
    clicksByStoreRaw,
  ] = await Promise.all([
    kv.get<number>("stats:views:total"),
    kv.get<number>("stats:clicks:total"),
    kv.get<number>(`stats:views:day:${today()}`),
    kv.get<number>(`stats:clicks:day:${today()}`),
    kv.get<number>("stats:installs:total"),
    kv.get<number>(`stats:installs:day:${today()}`),
    kv.hgetall<Record<string, number>>("stats:installs:by-platform"),
    kv.hgetall<Record<string, number>>("stats:views:referrers"),
    kv.hgetall<Record<string, number>>("stats:clicks:by-offer"),
    kv.hgetall<Record<string, string>>("stats:offer-titles"),
    kv.hgetall<Record<string, number>>("stats:clicks:by-store"),
  ]);

  const installsByPlatform = Object.entries(installsByPlatformRaw ?? {})
    .map(([platform, count]) => ({ platform, count: Number(count) }))
    .sort((a, b) => b.count - a.count);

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

  const clicksByStore = Object.entries(clicksByStoreRaw ?? {})
    .map(([store, count]) => ({ store, count: Number(count) }))
    .sort((a, b) => b.count - a.count);

  return {
    configured: true,
    totalViews: totalViews ?? 0,
    totalClicks: totalClicks ?? 0,
    viewsToday: viewsToday ?? 0,
    clicksToday: clicksToday ?? 0,
    totalInstalls: totalInstalls ?? 0,
    installsToday: installsToday ?? 0,
    installsByPlatform,
    topReferrers,
    clicksByStore,
    topOffers,
  };
}

// ---- Relatório de período (painel /admin, aba "Relatório") ----
//
// Pega os contadores DIÁRIOS que já gravamos (stats:views:day:AAAA-MM-DD e
// stats:clicks:day:AAAA-MM-DD) pros últimos N dias, soma, calcula a taxa de
// clique (CTR) do período inteiro, e compara a primeira metade do período
// com a segunda pra enxergar tendência (visita crescendo ou não, CTR
// melhorando ou não) — e a partir dessas DUAS tendências, dá um diagnóstico
// em texto simples de qual é o gargalo agora (tráfego ou conversão/oferta),
// do jeito que o Valter pediu: "faz o cálculo e diz: precisa de mais
// divulgação, ou precisa de preço mais baixo".
//
// É um diagnóstico simples e honesto, não mágica: com poucos dias de
// histórico ou números pequenos, qualquer variação pode ser ruído — por
// isso o texto avisa quando a base de comparação ainda é pequena demais
// pra confiar na tendência.

function dateKeysBack(days: number): string[] {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
  const now = Date.now();
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    keys.push(fmt.format(new Date(now - i * 86_400_000)));
  }
  return keys;
}

function ctr(views: number, clicks: number): number {
  return views > 0 ? (clicks / views) * 100 : 0;
}

export interface PeriodReport {
  configured: boolean;
  days: number;
  dateFrom: string;
  dateTo: string;
  totalViews: number;
  totalClicks: number;
  ctr: number;
  daily: { date: string; views: number; clicks: number }[];
  firstHalf: { views: number; clicks: number; ctr: number };
  secondHalf: { views: number; clicks: number; ctr: number };
  viewsGrowthPct: number | null;
  ctrChangePts: number | null;
  clicksByStore: { store: string; count: number }[];
  diagnosis: string[];
}

export async function getPeriodReport(days: number): Promise<PeriodReport> {
  const kv = getClient();
  const dates = dateKeysBack(days);
  const dateFrom = dates[0];
  const dateTo = dates[dates.length - 1];

  if (!kv) {
    return {
      configured: false,
      days,
      dateFrom,
      dateTo,
      totalViews: 0,
      totalClicks: 0,
      ctr: 0,
      daily: [],
      firstHalf: { views: 0, clicks: 0, ctr: 0 },
      secondHalf: { views: 0, clicks: 0, ctr: 0 },
      viewsGrowthPct: null,
      ctrChangePts: null,
      clicksByStore: [],
      diagnosis: [],
    };
  }

  const [viewsRaw, clicksRaw, clicksByStoreRaw] = await Promise.all([
    kv.mget<(number | null)[]>(dates.map((d) => `stats:views:day:${d}`)),
    kv.mget<(number | null)[]>(dates.map((d) => `stats:clicks:day:${d}`)),
    kv.hgetall<Record<string, number>>("stats:clicks:by-store"),
  ]);

  const daily = dates.map((date, i) => ({
    date,
    views: Number(viewsRaw?.[i] ?? 0),
    clicks: Number(clicksRaw?.[i] ?? 0),
  }));

  const totalViews = daily.reduce((sum, d) => sum + d.views, 0);
  const totalClicks = daily.reduce((sum, d) => sum + d.clicks, 0);

  const mid = Math.floor(daily.length / 2);
  const firstDays = daily.slice(0, mid);
  const secondDays = daily.slice(mid);
  const sum = (arr: typeof daily, key: "views" | "clicks") =>
    arr.reduce((s, d) => s + d[key], 0);

  const firstHalf = {
    views: sum(firstDays, "views"),
    clicks: sum(firstDays, "clicks"),
    ctr: ctr(sum(firstDays, "views"), sum(firstDays, "clicks")),
  };
  const secondHalf = {
    views: sum(secondDays, "views"),
    clicks: sum(secondDays, "clicks"),
    ctr: ctr(sum(secondDays, "views"), sum(secondDays, "clicks")),
  };

  const viewsGrowthPct =
    firstHalf.views > 0
      ? ((secondHalf.views - firstHalf.views) / firstHalf.views) * 100
      : null;
  const ctrChangePts =
    firstHalf.views > 0 && secondHalf.views > 0
      ? secondHalf.ctr - firstHalf.ctr
      : null;

  const clicksByStore = Object.entries(clicksByStoreRaw ?? {})
    .map(([store, count]) => ({ store, count: Number(count) }))
    .sort((a, b) => b.count - a.count);

  // Linha de corte pra considerar a tendência confiável: menos que isso de
  // visita no período inteiro é pouca base pra tirar conclusão — o texto
  // avisa em vez de fingir certeza.
  const LOW_SAMPLE = 200;
  const diagnosis: string[] = [];

  if (totalViews < LOW_SAMPLE) {
    diagnosis.push(
      `Ainda é pouco tráfego nesse período (${totalViews} visitas) pra tirar conclusão confiável — ` +
        `dá pra acompanhar a tendência, mas é cedo pra agir só com base nisso.`
    );
  }

  if (viewsGrowthPct !== null) {
    if (viewsGrowthPct >= 10) {
      diagnosis.push(
        `Visita crescendo (${viewsGrowthPct >= 0 ? "+" : ""}${viewsGrowthPct.toFixed(0)}% da ` +
          `primeira pra segunda metade do período) — a divulgação tá funcionando, continue nela.`
      );
    } else if (viewsGrowthPct <= -10) {
      diagnosis.push(
        `Visita caiu (${viewsGrowthPct.toFixed(0)}% da primeira pra segunda metade do período) — ` +
          `o principal a fazer agora é divulgação: mais ofertas no grupo do WhatsApp, Facebook, etc.`
      );
    } else {
      diagnosis.push(
        `Visita ficou estável (variação de ${viewsGrowthPct.toFixed(0)}%) — pra crescer, precisa de mais divulgação ativa, não só esperar.`
      );
    }
  }

  if (ctrChangePts !== null) {
    if (ctrChangePts >= 0.5) {
      diagnosis.push(
        `Taxa de clique melhorou (+${ctrChangePts.toFixed(1)} pontos) — as ofertas recentes estão convencendo mais.`
      );
    } else if (ctrChangePts <= -0.5) {
      diagnosis.push(
        `Taxa de clique caiu (${ctrChangePts.toFixed(1)} pontos) — sinal de que as ofertas atuais estão atraindo menos clique; ` +
          `vale revisar preço/desconto e trocar as que menos clicam.`
      );
    }
  }

  if (viewsGrowthPct !== null && viewsGrowthPct <= -10 && ctrChangePts !== null && ctrChangePts <= -0.5) {
    diagnosis.push(
      `Os dois caíram juntos (visita e taxa de clique) — vale atacar nos dois lados ao mesmo tempo: divulgar mais E revisar as ofertas em destaque.`
    );
  }

  if (diagnosis.length === 0 && totalViews >= LOW_SAMPLE) {
    diagnosis.push("Sem variação forte o suficiente nesse período pra apontar uma direção clara ainda.");
  }

  return {
    configured: true,
    days,
    dateFrom,
    dateTo,
    totalViews,
    totalClicks,
    ctr: ctr(totalViews, totalClicks),
    daily,
    firstHalf,
    secondHalf,
    viewsGrowthPct,
    ctrChangePts,
    clicksByStore,
    diagnosis,
  };
}
