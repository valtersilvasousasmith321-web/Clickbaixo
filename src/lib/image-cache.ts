import { Redis } from "@upstash/redis";
import crypto from "crypto";

// Cache persistente (Redis) de fotos de produto já baixadas, convertidas pra
// data URI (base64).
//
// Por quê isso existe: baixar a foto de cada produto direto na hora de
// montar o catálogo em PDF é a parte mais lenta e mais arriscada do processo
// — depende da rede do parceiro (Mercado Livre, Amazon etc.) responder
// rápido e não bloquear o pedido, tudo dentro do tempo que a função
// serverless da Vercel tem pra rodar. Com centenas de produtos, isso falha
// com frequência (ver catalog-pdf.tsx).
//
// A solução: baixar cada foto só UMA VEZ (via /api/admin/cache-imagens, em
// lotes pequenos que nunca estouram o tempo limite) e guardar o resultado
// aqui. Dali em diante, montar o catálogo não depende mais de buscar nada na
// rede do parceiro — só lê o que já está pronto no Redis, na hora, sem
// risco de timeout ou bloqueio.
// v2: toda foto guardada antes de 2026-12-14 pode ter ficado em WEBP (o
// react-pdf não desenha isso — ver fetchImageDataUri em catalog-pdf.tsx),
// então o bump aqui garante que nada dessa leva problemática seja
// reaproveitado; a partir de agora, só entra no cache o que já foi
// convertido pra JPEG de verdade.
const CACHE_VERSION = "v2";
const TTL_SECONDS = 60 * 24 * 60 * 60; // 60 dias — tempo de sobra pra reaproveitar,
// mas sem acumular pra sempre foto de produto que já saiu do catálogo.

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function keyFor(imageUrl: string): string {
  const hash = crypto.createHash("sha1").update(imageUrl).digest("hex");
  return `img-cache:${CACHE_VERSION}:${hash}`;
}

export async function getCachedImage(imageUrl: string): Promise<string | null> {
  const kv = getClient();
  if (!kv) return null;
  try {
    const cached = await kv.get<string>(keyFor(imageUrl));
    return cached ?? null;
  } catch (err) {
    console.error("[image-cache] falha ao ler cache:", err);
    return null;
  }
}

export async function setCachedImage(imageUrl: string, dataUri: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  try {
    await kv.set(keyFor(imageUrl), dataUri, { ex: TTL_SECONDS });
  } catch (err) {
    console.error("[image-cache] falha ao salvar cache:", err);
  }
}

// Lê várias de uma vez (uma chamada ao Redis em vez de N) — usado na hora de
// montar o catálogo, pra ver de cara quais fotos já estão prontas e quais
// ainda precisam ser buscadas ao vivo (fallback, ver catalog-pdf.tsx).
export async function getCachedImages(
  imageUrls: string[]
): Promise<Map<string, string | null>> {
  const result = new Map<string, string | null>();
  const kv = getClient();
  if (!kv || imageUrls.length === 0) return result;
  try {
    const keys = imageUrls.map(keyFor);
    const values = await kv.mget<(string | null)[]>(...keys);
    imageUrls.forEach((url, i) => {
      result.set(url, values[i] ?? null);
    });
  } catch (err) {
    console.error("[image-cache] falha ao ler cache em lote:", err);
  }
  return result;
}

export function isImageCacheConfigured(): boolean {
  return getClient() !== null;
}
