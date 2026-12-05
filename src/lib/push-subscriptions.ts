import { Redis } from "@upstash/redis";

// Assinaturas de notificação push do navegador (Web Push) — guardadas no
// mesmo Redis (Upstash) já usado pelo resto do site. Cada visitante que
// autoriza notificações no navegador gera uma "subscription" (endpoint +
// chaves de criptografia) que ficamos guardando aqui pra poder mandar avisos
// de oferta nova / promoção relâmpago depois, sem precisar de e-mail nem
// WhatsApp.

export interface PushSubscriptionRecord {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  // ID anônimo do aparelho (ver src/lib/device-id.ts) — liga essa assinatura
  // de push ao histórico de cliques por categoria em /lib/interests.ts, pra
  // dar pra mandar notificação só pra quem se interessa por aquele assunto.
  deviceId?: string;
  // E-mail da conta VIP, só preenchido quando o servidor confirmou (pela
  // sessão) que quem assinou o push é mesmo um assinante VIP ativo — nunca
  // confiar nisso vindo direto do corpo da requisição do navegador. Usado
  // pra mandar o alerta de promoção relâmpago 1h antes pra quem é VIP.
  vipEmail?: string;
  createdAt: string;
}

const REDIS_HASH_KEY = "push:subscriptions";

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function isPushConfigured(): boolean {
  return getClient() !== null;
}

export async function savePushSubscription(sub: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  deviceId?: string;
  vipEmail?: string;
}): Promise<boolean> {
  const client = getClient();
  if (!client) return false;

  const record: PushSubscriptionRecord = {
    endpoint: sub.endpoint,
    keys: sub.keys,
    deviceId: sub.deviceId,
    vipEmail: sub.vipEmail,
    createdAt: new Date().toISOString(),
  };

  // Usamos o endpoint como campo do hash — assim, se a mesma pessoa assinar
  // de novo (ex.: reinstalou o navegador), não duplica.
  await client.hset(REDIS_HASH_KEY, { [sub.endpoint]: JSON.stringify(record) });
  return true;
}

export async function removePushSubscription(endpoint: string): Promise<void> {
  const client = getClient();
  if (!client) return;
  await client.hdel(REDIS_HASH_KEY, endpoint);
}

export async function getAllPushSubscriptions(): Promise<PushSubscriptionRecord[]> {
  const client = getClient();
  if (!client) return [];

  const all = await client.hgetall<Record<string, string>>(REDIS_HASH_KEY);
  if (!all) return [];

  return Object.values(all)
    .map((raw) => {
      try {
        return typeof raw === "string" ? (JSON.parse(raw) as PushSubscriptionRecord) : (raw as unknown as PushSubscriptionRecord);
      } catch {
        return null;
      }
    })
    .filter((v): v is PushSubscriptionRecord => v !== null);
}
