import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { Redis } from "@upstash/redis";

// Contas do plano Clickbaixo VIP — assinatura mensal (R$9,90) que dá acesso a:
// sem anúncio, alerta de promoção relâmpago 1h antes da geral, e um
// formulário de busca personalizada ("quero isso, acha pra mim").
//
// Guardado no mesmo Redis (Upstash) já usado pelo resto do site. Chave
// primária é o e-mail (sempre em minúsculo). Senha nunca fica em texto
// puro: usamos scrypt nativo do Node (sem dependência nova) com um salt
// aleatório por conta.

export type VipStatus = "pendente" | "ativo" | "atrasado" | "cancelado";

export interface VipAccount {
  email: string;
  name: string;
  phone: string;
  cpfCnpj: string;
  passwordHash: string; // "<salt>:<hash>" em hex
  // Identificador próprio da assinatura (não vem de nenhum gateway — o
  // Mercado Pago não tem conceito de "assinatura Pix", só pagamentos
  // avulsos). Usado como chave de busca e como sufixo do external_reference
  // de cada cobrança Pix gerada ("vip-<mpSubscriptionId>").
  mpSubscriptionId: string;
  // Id do pagamento Pix mais recente gerado pro ciclo atual (pra reexibir o
  // mesmo QR code sem gerar cobrança nova toda hora que a pessoa recarrega
  // a página).
  lastPaymentId?: string;
  // Data (ISO) em que o próximo ciclo mensal vence. Quem avança essa data
  // somos nós mesmos (ver renewVipCycle), diferente do Asaas que fazia isso
  // sozinho numa assinatura recorrente de verdade.
  nextDueDate: string;
  status: VipStatus;
  createdAt: string;
  updatedAt: string;
  // Programa de indicação ("indique e ganhe"): todo assinante tem um código
  // próprio pra compartilhar (link /vip/cadastro?ref=CODIGO). Quando alguém
  // se cadastra usando o código de outra pessoa, guardamos o e-mail de quem
  // indicou em referredBy. referralRewardGrantedAt marca quando a
  // recompensa (1 mês grátis pros dois) já foi concedida, pra nunca
  // conceder duas vezes pro mesmo indicado.
  referralCode: string;
  referredBy?: string;
  referralRewardGrantedAt?: string;
  // Preço promocional do 1º ciclo (ex.: promoção de Natal, R$1,99), só pra
  // quem se cadastrou dentro da janela da promoção. Guardado na conta pra
  // se o Pix do 1º ciclo expirar e precisar gerar de novo (ver
  // /api/vip/me), a cobrança nova continue no mesmo preço — nunca recalcula
  // pela data atual, porque a promoção pode já ter acabado nesse meio
  // tempo. A partir do 2º ciclo (renovação mensal) sempre cobra o preço
  // cheio, independente desse campo.
  firstCyclePromoPrice?: number;
}

// Promoção de Natal 2026, a pedido do usuário: quem assina o VIP dentro
// dessa janela paga só R$1,99 no 1º mês (em vez dos R$9,90 normais). Do 2º
// mês em diante (renovação) sempre volta pro preço cheio — ver
// handleVipPaymentApproved no webhook do marketplace, que nunca usa esse
// preço promocional. Janela: do dia 2026-12-11 até o fim do dia de Natal
// (2026-12-25), horário de Brasília. Usado tanto no servidor (preço real
// cobrado) quanto na página de cadastro (texto exibido) — se quiser
// estender/encerrar a promoção antes, é só mudar as datas aqui.
export const CHRISTMAS_PROMO_PRICE = 1.99;
const CHRISTMAS_PROMO_START = new Date("2026-12-11T00:00:00-03:00");
const CHRISTMAS_PROMO_END = new Date("2026-12-25T23:59:59-03:00");

export function isChristmasPromoActive(): boolean {
  const now = new Date();
  return now >= CHRISTMAS_PROMO_START && now <= CHRISTMAS_PROMO_END;
}

const ACCOUNTS_KEY = "vip:accounts"; // hash: email -> VipAccount (JSON)
const BY_SUBSCRIPTION_KEY = "vip:accounts-by-subscription"; // hash: mpSubscriptionId -> email
const BY_REFERRAL_CODE_KEY = "vip:accounts-by-referral-code"; // hash: código -> email
const REFERRAL_REWARDS_KEY = "vip:referral-rewards"; // lista: histórico de recompensas concedidas
const SESSION_PREFIX = "vip:session:"; // string: token -> email (com TTL)
const SEARCH_REQUESTS_KEY = "vip:buscas"; // lista: pedidos de busca personalizada
const AD_CHECKS_KEY = "vip:verificacoes-anuncio"; // lista: verificações de anúncio/link de terceiro

const SESSION_TTL_SECONDS = 60 * 24 * 60 * 60; // 60 dias

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function isVipConfigured(): boolean {
  return getClient() !== null;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

export async function getVipAccount(email: string): Promise<VipAccount | null> {
  const kv = getClient();
  if (!kv) return null;
  const data = await kv.hget<VipAccount>(ACCOUNTS_KEY, normalizeEmail(email));
  return data ?? null;
}

export async function getVipAccountBySubscriptionId(
  subscriptionId: string
): Promise<VipAccount | null> {
  const kv = getClient();
  if (!kv) return null;
  const email = await kv.hget<string>(BY_SUBSCRIPTION_KEY, subscriptionId);
  if (!email) return null;
  return getVipAccount(email);
}

export async function saveVipAccount(account: VipAccount): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await kv.hset(ACCOUNTS_KEY, { [account.email]: account });
  await kv.hset(BY_SUBSCRIPTION_KEY, { [account.mpSubscriptionId]: account.email });
  if (account.referralCode) {
    await kv.hset(BY_REFERRAL_CODE_KEY, { [account.referralCode]: account.email });
  }
}

// status muda pra "ativo" junto com justActivated=true só na primeira vez
// que a conta vira ativa (ex.: primeiro pagamento confirmado) — é esse
// instante que dispara a recompensa do programa de indicação no webhook.
export async function updateVipStatus(
  subscriptionId: string,
  status: VipStatus
): Promise<{ account: VipAccount; justActivated: boolean } | null> {
  const account = await getVipAccountBySubscriptionId(subscriptionId);
  if (!account) return null;
  const justActivated = status === "ativo" && account.status !== "ativo";
  const updated: VipAccount = { ...account, status, updatedAt: new Date().toISOString() };
  await saveVipAccount(updated);
  return { account: updated, justActivated };
}

// ---- Programa de indicação ----

function randomReferralCode(): string {
  return randomBytes(4).toString("hex"); // 8 caracteres, curto o bastante pra digitar/copiar
}

export async function createUniqueReferralCode(): Promise<string> {
  const kv = getClient();
  if (!kv) return randomReferralCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomReferralCode();
    const existing = await kv.hget<string>(BY_REFERRAL_CODE_KEY, code);
    if (!existing) return code;
  }
  return randomReferralCode();
}

export async function getVipAccountByReferralCode(code: string): Promise<VipAccount | null> {
  const kv = getClient();
  if (!kv) return null;
  const email = await kv.hget<string>(BY_REFERRAL_CODE_KEY, code.trim());
  if (!email) return null;
  return getVipAccount(email);
}

export async function markReferralRewardGranted(email: string): Promise<void> {
  const account = await getVipAccount(email);
  if (!account) return;
  await saveVipAccount({ ...account, referralRewardGrantedAt: new Date().toISOString() });
}

export interface VipReferralReward {
  id: string;
  referrerEmail: string;
  referredEmail: string;
  success: boolean;
  error?: string;
  createdAt: string;
}

export async function logReferralReward(
  input: Omit<VipReferralReward, "id" | "createdAt">
): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  const entry: VipReferralReward = {
    ...input,
    id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  await kv.rpush(REFERRAL_REWARDS_KEY, entry);
}

export async function getReferralRewards(): Promise<VipReferralReward[]> {
  const kv = getClient();
  if (!kv) return [];
  const list = await kv.lrange<VipReferralReward>(REFERRAL_REWARDS_KEY, 0, -1);
  return list.reverse();
}

export async function getAllVipAccounts(): Promise<VipAccount[]> {
  const kv = getClient();
  if (!kv) return [];
  const all = await kv.hgetall<Record<string, VipAccount>>(ACCOUNTS_KEY);
  if (!all) return [];
  return Object.values(all).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// ---- Sessão (cookie httpOnly aponta pra um token opaco; o Redis é quem
// sabe a que e-mail ele pertence) ----

export async function createVipSession(email: string): Promise<string> {
  const kv = getClient();
  const token = randomBytes(32).toString("hex");
  if (!kv) return token;
  await kv.set(`${SESSION_PREFIX}${token}`, normalizeEmail(email), { ex: SESSION_TTL_SECONDS });
  return token;
}

export async function getVipSessionEmail(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const kv = getClient();
  if (!kv) return null;
  const email = await kv.get<string>(`${SESSION_PREFIX}${token}`);
  return email ?? null;
}

export async function destroyVipSession(token: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await kv.del(`${SESSION_PREFIX}${token}`);
}

// ---- Pedidos de busca personalizada ----

export interface VipSearchRequest {
  id: string;
  email: string;
  name: string;
  oQueProcura: string;
  faixaPreco: string;
  observacoes: string;
  status: "pendente" | "respondido";
  createdAt: string;
}

export async function addSearchRequest(
  input: Omit<VipSearchRequest, "id" | "status" | "createdAt">
): Promise<VipSearchRequest> {
  const request: VipSearchRequest = {
    ...input,
    id: `busca-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: "pendente",
    createdAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.rpush(SEARCH_REQUESTS_KEY, request);
  return request;
}

export async function getSearchRequests(): Promise<VipSearchRequest[]> {
  const kv = getClient();
  if (!kv) return [];
  const list = await kv.lrange<VipSearchRequest>(SEARCH_REQUESTS_KEY, 0, -1);
  return list.reverse();
}

export async function markSearchRequestResolved(id: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  const list = await kv.lrange<VipSearchRequest>(SEARCH_REQUESTS_KEY, 0, -1);
  const index = list.findIndex((r) => r.id === id);
  if (index === -1) return;
  const updated: VipSearchRequest = { ...list[index], status: "respondido" };
  await kv.lset(SEARCH_REQUESTS_KEY, index, updated);
}

// ---- Verificação de anúncio/link de terceiro ("Verificar anúncio") ----
//
// Ferramenta pedida pelo usuário (2026-12-11): assinante VIP cola um link
// de anúncio que viu em outro lugar (não é da base de ofertas do
// Clickbaixo) e o sistema roda uma checagem automática na hora (ver
// checkAdLink em lib/ad-fraud-check.ts) — sinal de golpe, preço batendo,
// página existindo de verdade. O resultado já volta na hora pro
// assinante, e cada verificação fica guardada aqui pra revisão manual
// depois (o usuário pode corrigir o veredito se achar que o robô errou).

export type AdCheckVerdict = "confiavel" | "atencao" | "alto_risco";

export interface VipAdCheck {
  id: string;
  email: string;
  url: string;
  precoInformado?: string;
  observacoes?: string;
  verdict: AdCheckVerdict;
  signals: string[];
  checkedDomain: string | null;
  finalUrl: string | null;
  fetchOk: boolean;
  reviewed: boolean;
  createdAt: string;
}

export async function addAdCheck(
  input: Omit<VipAdCheck, "id" | "reviewed" | "createdAt">
): Promise<VipAdCheck> {
  const check: VipAdCheck = {
    ...input,
    id: `adcheck-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    reviewed: false,
    createdAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.rpush(AD_CHECKS_KEY, check);
  return check;
}

export async function getAdChecks(): Promise<VipAdCheck[]> {
  const kv = getClient();
  if (!kv) return [];
  const list = await kv.lrange<VipAdCheck>(AD_CHECKS_KEY, 0, -1);
  return list.reverse();
}

export async function markAdCheckReviewed(id: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  const list = await kv.lrange<VipAdCheck>(AD_CHECKS_KEY, 0, -1);
  const index = list.findIndex((c) => c.id === id);
  if (index === -1) return;
  const updated: VipAdCheck = { ...list[index], reviewed: true };
  await kv.lset(AD_CHECKS_KEY, index, updated);
}

// ---- Ciclo da assinatura (quem controla a data agora somos nós, não o
// gateway de pagamento — ver nota em mercadopago.ts) ----

// Empurra a próxima cobrança alguns dias pra frente sem mexer em mais nada
// da conta. Usado tanto na recompensa do programa de indicação (+30 dias
// pros dois quando o indicado ativa a conta) quanto na renovação normal do
// ciclo mensal.
export async function pushNextDueDate(email: string, days: number): Promise<VipAccount | null> {
  const account = await getVipAccount(email);
  if (!account) return null;
  const next = new Date(`${account.nextDueDate}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  const updated: VipAccount = {
    ...account,
    nextDueDate: next.toISOString().slice(0, 10),
    updatedAt: new Date().toISOString(),
  };
  await saveVipAccount(updated);
  return updated;
}

// Evita processar o mesmo evento de webhook duas vezes (o Mercado Pago pode
// reenviar a mesma notificação). TTL de 7 dias é mais do que suficiente
// pra cobrir qualquer reenvio.
export async function markWebhookEventProcessed(eventId: string): Promise<boolean> {
  const kv = getClient();
  if (!kv) return true; // sem Redis, não dá pra deduplicar — segue em frente
  const key = `vip:webhook-event:${eventId}`;
  const result = await kv.set(key, "1", { ex: 7 * 24 * 60 * 60, nx: true });
  return result === "OK";
}
