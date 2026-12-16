import { Redis } from "@upstash/redis";

// "Auditoria de parceiros" (painel /admin, aba Estatísticas): dois
// problemas resolvidos juntos, porque o Valter pediu os dois de uma vez —
// (1) um link salvo e clicável pra cada painel de afiliado/anúncio (Amazon,
// Mercado Livre, AliExpress, Adsterra...), pra abrir direto sem precisar
// procurar a URL toda vez, e (2) um lugar de anotar o que ele viu lá
// (cliques, pedidos, ganho) — assim o Clickbaixo vai acumulando um
// histórico próprio desses números, mesmo eles vivendo em painéis que a
// gente não controla e não tem como ler automaticamente.

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export interface AffiliateLink {
  id: string;
  store: string; // "Amazon", "Mercado Livre", "AliExpress", "Adsterra", etc. — texto livre
  url: string;
}

export interface AffiliateAuditEntry {
  id: string;
  store: string;
  date: string; // YYYY-MM-DD, a data a que os números se referem (não a data que foi salvo)
  clicks: number | null;
  orders: number | null;
  earnings: number | null; // R$
  notes?: string;
  createdAt: string;
}

const LINKS_KEY = "affiliate-links:list"; // hash: id -> AffiliateLink (JSON)
const AUDIT_KEY = "affiliate-links:audit"; // hash: id -> AffiliateAuditEntry (JSON)

// Links já conhecidos pelos prints que o Valter mandou — pré-cadastrados
// pra já vir útil sem precisar digitar nada; ele pode editar/apagar/
// acrescentar outros (Magalu, Shopee...) a qualquer momento pelo painel.
const DEFAULT_LINKS: AffiliateLink[] = [
  {
    id: "default-amazon",
    store: "Amazon (Associados)",
    url: "https://associados.amazon.com.br/p/reporting/earnings",
  },
  {
    id: "default-mercadolivre",
    store: "Mercado Livre (Afiliados)",
    url: "https://www.mercadolivre.com.br/afiliados/hub",
  },
  {
    id: "default-aliexpress",
    store: "AliExpress (Portals)",
    url: "https://portals.aliexpress.com/affiportals/web/report/traffic_report.htm",
  },
  {
    id: "default-adsterra",
    store: "Adsterra (anúncios)",
    url: "https://beta.publishers.adsterra.com/stats",
  },
];

export async function getAffiliateLinks(): Promise<AffiliateLink[]> {
  const kv = getClient();
  if (!kv) return DEFAULT_LINKS;
  const raw = await kv.hgetall<Record<string, AffiliateLink>>(LINKS_KEY);
  if (!raw || Object.keys(raw).length === 0) {
    // Primeira vez: semeia os padrões no banco, pra dar pra editar/apagar
    // depois (se ficasse só hardcoded no código, não dava).
    await kv.hset(
      LINKS_KEY,
      Object.fromEntries(DEFAULT_LINKS.map((l) => [l.id, l]))
    );
    return DEFAULT_LINKS;
  }
  return Object.values(raw).sort((a, b) => a.store.localeCompare(b.store, "pt-BR"));
}

export async function addAffiliateLink(store: string, url: string): Promise<AffiliateLink> {
  const kv = getClient();
  const link: AffiliateLink = { id: `link-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, store, url };
  if (kv) await kv.hset(LINKS_KEY, { [link.id]: link });
  return link;
}

export async function deleteAffiliateLink(id: string): Promise<void> {
  const kv = getClient();
  if (kv) await kv.hdel(LINKS_KEY, id);
}

export async function addAuditEntry(
  entry: Omit<AffiliateAuditEntry, "id" | "createdAt">
): Promise<AffiliateAuditEntry> {
  const kv = getClient();
  const full: AffiliateAuditEntry = {
    ...entry,
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  if (kv) await kv.hset(AUDIT_KEY, { [full.id]: full });
  return full;
}

export async function getAuditEntries(): Promise<AffiliateAuditEntry[]> {
  const kv = getClient();
  if (!kv) return [];
  const raw = await kv.hgetall<Record<string, AffiliateAuditEntry>>(AUDIT_KEY);
  if (!raw) return [];
  return Object.values(raw).sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteAuditEntry(id: string): Promise<void> {
  const kv = getClient();
  if (kv) await kv.hdel(AUDIT_KEY, id);
}
