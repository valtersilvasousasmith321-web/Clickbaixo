import { Redis } from "@upstash/redis";
import type { Offer } from "@/lib/offers";

// Perfil de interesse por categoria, por aparelho — sem nome, e-mail nem
// qualquer dado pessoal. Cada navegador gera um ID aleatório (ver
// src/lib/device-id.ts) e, a cada clique numa oferta, somamos +1 ponto na
// categoria daquela oferta pra aquele ID. Com isso dá pra mandar notificação
// push só pra quem realmente costuma clicar naquela categoria, em vez de
// avisar todo mundo de tudo.

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function interestsKey(deviceId: string) {
  return `interests:${deviceId}`;
}

export async function recordInterest(deviceId: string, category: Offer["category"]): Promise<void> {
  const client = getClient();
  if (!client || !deviceId) return;
  await client.hincrby(interestsKey(deviceId), category, 1);
}

export async function getTopCategory(deviceId: string): Promise<Offer["category"] | null> {
  const client = getClient();
  if (!client || !deviceId) return null;

  const counts = await client.hgetall<Record<string, number>>(interestsKey(deviceId));
  if (!counts) return null;

  let top: Offer["category"] | null = null;
  let topCount = 0;
  for (const [category, count] of Object.entries(counts)) {
    const n = Number(count);
    if (n > topCount) {
      topCount = n;
      top = category as Offer["category"];
    }
  }
  return top;
}
