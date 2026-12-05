import { Redis } from "@upstash/redis";

// Lista de interessados em receber ofertas (e-mail e/ou WhatsApp) — usada
// pra avisar de promoções relâmpago sem depender só de quem visita o site
// por acaso. Guardamos no mesmo Redis (Upstash) já usado pelas estatísticas
// e ofertas, então não precisa de nenhuma configuração nova.
//
// Sem Redis configurado (ambiente local sem as variáveis), as funções
// simplesmente não gravam nada — o formulário continua funcionando no ar,
// só não persiste local.

export interface Subscriber {
  id: string;
  email: string | null;
  whatsapp: string | null;
  createdAt: string;
}

const REDIS_LIST_KEY = "subscribers:list";

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function isSubscribersConfigured(): boolean {
  return getClient() !== null;
}

function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function normalizeWhatsapp(raw: string): string | null {
  const digits = onlyDigits(raw);
  if (digits.length < 10) return null;
  // Se já veio com código do país (ex.: 55...), mantém; senão assume BR.
  if (digits.startsWith("55") && digits.length >= 12) return digits;
  return `55${digits}`;
}

function normalizeEmail(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

export interface AddSubscriberInput {
  email?: string | null;
  whatsapp?: string | null;
}

export interface AddSubscriberResult {
  ok: boolean;
  error?: string;
  subscriber?: Subscriber;
}

export async function addSubscriber(input: AddSubscriberInput): Promise<AddSubscriberResult> {
  const email = input.email ? normalizeEmail(input.email) : null;
  const whatsapp = input.whatsapp ? normalizeWhatsapp(input.whatsapp) : null;

  if (input.email && !email) {
    return { ok: false, error: "E-mail inválido" };
  }
  if (input.whatsapp && !whatsapp) {
    return { ok: false, error: "WhatsApp inválido" };
  }
  if (!email && !whatsapp) {
    return { ok: false, error: "Informe e-mail ou WhatsApp" };
  }

  const subscriber: Subscriber = {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email,
    whatsapp,
    createdAt: new Date().toISOString(),
  };

  const kv = getClient();
  if (!kv) {
    // Sem banco configurado: aceita o cadastro (não quebra a experiência do
    // usuário), só não fica salvo em lugar nenhum.
    return { ok: true, subscriber };
  }

  // Evita duplicata simples: já existe esse e-mail ou whatsapp na lista?
  const existing = await kv.lrange<Subscriber>(REDIS_LIST_KEY, 0, -1);
  const isDuplicate = existing.some(
    (s) => (email && s.email === email) || (whatsapp && s.whatsapp === whatsapp)
  );
  if (isDuplicate) {
    return { ok: true, subscriber };
  }

  await kv.rpush(REDIS_LIST_KEY, subscriber);
  return { ok: true, subscriber };
}

export async function getSubscribers(): Promise<Subscriber[]> {
  const kv = getClient();
  if (!kv) return [];
  const list = await kv.lrange<Subscriber>(REDIS_LIST_KEY, 0, -1);
  return list.reverse();
}
