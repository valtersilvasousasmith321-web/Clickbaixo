import { randomBytes } from "crypto";
import { Redis } from "@upstash/redis";

// Parceiros/indicadores externos: pessoas de fora da empresa que pegam o
// link de uma oferta já publicada no Clickbaixo e compartilham por conta
// própria (WhatsApp, redes sociais etc.) pra tentar vender pra alguém.
//
// Cada parceiro cadastrado aqui no /admin ganha um código próprio. Esse
// código vira um parâmetro (?p=codigo) no link da oferta — ex.:
// clickbaixo.com.br/oferta/123?p=abcd1234 — e toda vez que alguém abre
// esse link, a gente sabe que foi por causa daquele parceiro específico.
//
// Importante: não tem como saber automaticamente se a pessoa realmente
// comprou depois de clicar (o site não recebe nenhuma confirmação de
// compra da Amazon, Shopee etc.) — só sabemos que o link foi aberto. A
// venda em si (valor, comissão) é sempre confirmada manualmente aqui no
// painel, quando o parceiro avisa que vendeu.

export interface Partner {
  id: string; // código curto usado no link (?p=ID)
  name: string;
  contact: string; // WhatsApp/telefone/e-mail combinado com o parceiro
  active: boolean;
  createdAt: string;
}

export interface PartnerSale {
  id: string;
  partnerId: string;
  offerId: string;
  offerTitle: string; // snapshot do título, pra não depender da oferta continuar existindo
  saleValue: number;
  commissionValue: number;
  notes?: string;
  confirmedAt: string;
}

export interface PartnerClickBreakdown {
  offerId: string;
  offerTitle: string;
  count: number;
}

const PARTNERS_KEY = "partners:accounts"; // hash: id -> Partner
const CLICKS_KEY = "partners:clicks"; // hash: "partnerId:offerId" -> contagem
const OFFER_TITLES_KEY = "partners:offer-titles"; // hash: offerId -> título (cache pro painel)
const SALES_KEY = "partners:sales"; // lista: PartnerSale
const COMMISSION_PERCENT_KEY = "partners:commission-percent"; // número (%), pra ofertas afiliadas (Amazon etc.)
const OWN_PRODUCT_COMMISSION_PERCENT_KEY = "partners:own-product-commission-percent"; // número (%), só pra produtos próprios

// Começa baixo de propósito: a ideia é testar com os primeiros parceiros
// com uma fatia pequena da comissão que a própria Amazon paga (hoje em
// torno de 8%) e só subir — até no máximo metade dela — se a pessoa se
// destacar vendendo de verdade. Ajustável a qualquer momento no /admin.
const DEFAULT_COMMISSION_PERCENT = 4;

// Produto próprio não tem a Amazon tirando a parte dela antes — a margem é
// toda do Valter — então dá pra começar com uma fatia maior pro parceiro.
const DEFAULT_OWN_PRODUCT_COMMISSION_PERCENT = 15;

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function randomPartnerId(): string {
  return randomBytes(4).toString("hex"); // 8 caracteres, curto o bastante pra ir numa URL
}

export async function createPartner(input: { name: string; contact: string }): Promise<Partner> {
  const partner: Partner = {
    id: randomPartnerId(),
    name: input.name,
    contact: input.contact,
    active: true,
    createdAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.hset(PARTNERS_KEY, { [partner.id]: partner });
  return partner;
}

export async function getPartner(id: string): Promise<Partner | null> {
  const kv = getClient();
  if (!kv) return null;
  const partner = await kv.hget<Partner>(PARTNERS_KEY, id);
  return partner ?? null;
}

export async function getAllPartners(): Promise<Partner[]> {
  const kv = getClient();
  if (!kv) return [];
  const all = await kv.hgetall<Record<string, Partner>>(PARTNERS_KEY);
  if (!all) return [];
  return Object.values(all).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setPartnerActive(id: string, active: boolean): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  const partner = await getPartner(id);
  if (!partner) return;
  await kv.hset(PARTNERS_KEY, { [id]: { ...partner, active } });
}

// Chamado quando alguém abre o link compartilhado por um parceiro
// (/oferta/[id]?p=codigo) — ver src/components/PartnerClickTracker.tsx.
export async function trackPartnerClick(
  partnerId: string,
  offerId: string,
  offerTitle: string
): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await Promise.all([
    kv.hincrby(CLICKS_KEY, `${partnerId}:${offerId}`, 1),
    kv.hset(OFFER_TITLES_KEY, { [offerId]: offerTitle }),
  ]);
}

// Cliques agrupados por parceiro, cada um com o detalhamento por oferta —
// usado no painel /admin pra mostrar o "movimento" de cada parceiro.
export async function getPartnerClicks(): Promise<Record<string, PartnerClickBreakdown[]>> {
  const kv = getClient();
  if (!kv) return {};
  const [raw, titles] = await Promise.all([
    kv.hgetall<Record<string, number>>(CLICKS_KEY),
    kv.hgetall<Record<string, string>>(OFFER_TITLES_KEY),
  ]);
  const byPartner: Record<string, PartnerClickBreakdown[]> = {};
  for (const [key, count] of Object.entries(raw ?? {})) {
    const separatorIndex = key.indexOf(":");
    if (separatorIndex === -1) continue;
    const partnerId = key.slice(0, separatorIndex);
    const offerId = key.slice(separatorIndex + 1);
    if (!byPartner[partnerId]) byPartner[partnerId] = [];
    byPartner[partnerId].push({
      offerId,
      offerTitle: titles?.[offerId] ?? "(oferta removida)",
      count: Number(count),
    });
  }
  for (const list of Object.values(byPartner)) {
    list.sort((a, b) => b.count - a.count);
  }
  return byPartner;
}

export async function addPartnerSale(
  input: Omit<PartnerSale, "id" | "confirmedAt">
): Promise<PartnerSale> {
  const sale: PartnerSale = {
    ...input,
    id: `venda-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    confirmedAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.rpush(SALES_KEY, sale);
  return sale;
}

export async function getPartnerSales(): Promise<PartnerSale[]> {
  const kv = getClient();
  if (!kv) return [];
  const list = await kv.lrange<PartnerSale>(SALES_KEY, 0, -1);
  return list.reverse();
}

export async function getCommissionPercent(): Promise<number> {
  const kv = getClient();
  if (!kv) return DEFAULT_COMMISSION_PERCENT;
  const value = await kv.get<number>(COMMISSION_PERCENT_KEY);
  return value ?? DEFAULT_COMMISSION_PERCENT;
}

export async function setCommissionPercent(percent: number): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await kv.set(COMMISSION_PERCENT_KEY, percent);
}

export async function getOwnProductCommissionPercent(): Promise<number> {
  const kv = getClient();
  if (!kv) return DEFAULT_OWN_PRODUCT_COMMISSION_PERCENT;
  const value = await kv.get<number>(OWN_PRODUCT_COMMISSION_PERCENT_KEY);
  return value ?? DEFAULT_OWN_PRODUCT_COMMISSION_PERCENT;
}

export async function setOwnProductCommissionPercent(percent: number): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await kv.set(OWN_PRODUCT_COMMISSION_PERCENT_KEY, percent);
}
