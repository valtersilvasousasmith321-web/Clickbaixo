import { Redis } from "@upstash/redis";

// Limita tentativas de login do /admin por IP, pra dificultar força bruta
// na senha. Usa o mesmo banco Redis (Upstash) já conectado pro painel de
// estatísticas — se ele não estiver configurado, o limite simplesmente não
// é aplicado (fica só a senha em si), em vez de quebrar o login.

const MAX_ATTEMPTS = 10;
const WINDOW_SECONDS = 10 * 60; // 10 minutos

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** true = pode tentar; false = excedeu o limite de tentativas erradas. */
export async function canAttemptLogin(ip: string): Promise<boolean> {
  const kv = getClient();
  if (!kv) return true;
  const attempts = await kv.get<number>(`login-attempts:${ip}`);
  return (attempts ?? 0) < MAX_ATTEMPTS;
}

export async function registerFailedAttempt(ip: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  const key = `login-attempts:${ip}`;
  const count = await kv.incr(key);
  if (count === 1) {
    await kv.expire(key, WINDOW_SECONDS);
  }
}

export async function clearAttempts(ip: string): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await kv.del(`login-attempts:${ip}`);
}
