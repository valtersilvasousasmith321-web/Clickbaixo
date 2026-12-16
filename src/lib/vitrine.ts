import { Redis } from "@upstash/redis";

// "Vitrine digital" (painel /admin, aba Vitrine; exibição em /vitrine):
// o Valter quer uma tela separada, pra abrir numa Smart TV/monitor nos
// pontos físicos (loja, parceiros), que fica passando publicidade em
// tela cheia sozinha — trocando de banner a cada alguns segundos,
// misturando banners nossos/de parceiros com os anúncios da Adsterra.
// Aqui fica só o cadastro dos banners; a Adsterra é intercalada direto
// na página /vitrine, sem precisar guardar nada sobre ela aqui.

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export interface VitrineBanner {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  enabled: boolean;
  order: number; // menor = aparece primeiro no rodízio
  createdAt: string;
}

const BANNERS_KEY = "vitrine:banners"; // hash: id -> VitrineBanner (JSON)

// Pré-cadastrado assim que a vitrine existir, do mesmo jeito que os links
// de afiliado em affiliate-links.ts — o Valter pediu pra já vir um banner
// do MetaDocExpress (produto da própria empresa), e o painel admin exige
// senha que não temos aqui; depois de criado, dá pra editar/pausar/apagar
// normalmente pelo painel, igual qualquer outro banner.
const DEFAULT_BANNERS: VitrineBanner[] = [
  {
    id: "default-metadocexpress",
    title: "MetaDocExpress",
    imageUrl: "/banners/metadoc-express.png",
    linkUrl: "https://metadocexpress.com.br",
    enabled: true,
    order: 0,
    createdAt: new Date(0).toISOString(),
  },
];

export async function getAllVitrineBanners(): Promise<VitrineBanner[]> {
  const kv = getClient();
  if (!kv) return DEFAULT_BANNERS;
  const raw = await kv.hgetall<Record<string, VitrineBanner>>(BANNERS_KEY);
  if (!raw || Object.keys(raw).length === 0) {
    await kv.hset(
      BANNERS_KEY,
      Object.fromEntries(DEFAULT_BANNERS.map((b) => [b.id, b]))
    );
    return DEFAULT_BANNERS;
  }
  return Object.values(raw).sort((a, b) => a.order - b.order);
}

/** Só os habilitados, ordenados — o que a página /vitrine de verdade mostra. */
export async function getActiveVitrineBanners(): Promise<VitrineBanner[]> {
  const all = await getAllVitrineBanners();
  return all.filter((b) => b.enabled);
}

export async function addVitrineBanner(
  title: string,
  imageUrl: string,
  linkUrl?: string
): Promise<VitrineBanner> {
  const kv = getClient();
  const all = await getAllVitrineBanners();
  const maxOrder = all.reduce((max, b) => Math.max(max, b.order), -1);
  const banner: VitrineBanner = {
    id: `vitrine-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    imageUrl,
    linkUrl: linkUrl || undefined,
    enabled: true,
    order: maxOrder + 1,
    createdAt: new Date().toISOString(),
  };
  if (kv) await kv.hset(BANNERS_KEY, { [banner.id]: banner });
  return banner;
}

export async function updateVitrineBanner(
  id: string,
  patch: Partial<Pick<VitrineBanner, "title" | "imageUrl" | "linkUrl" | "enabled" | "order">>
): Promise<VitrineBanner | null> {
  const kv = getClient();
  if (!kv) return null;
  const raw = await kv.hgetall<Record<string, VitrineBanner>>(BANNERS_KEY);
  const current = raw?.[id];
  if (!current) return null;
  const updated: VitrineBanner = { ...current, ...patch };
  await kv.hset(BANNERS_KEY, { [id]: updated });
  return updated;
}

/** Troca a ordem de um banner com o vizinho (pra "subir"/"descer" na lista do painel). */
export async function swapVitrineBannerOrder(id: string, direction: "up" | "down"): Promise<void> {
  const all = await getAllVitrineBanners();
  const index = all.findIndex((b) => b.id === id);
  if (index === -1) return;
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= all.length) return;
  const a = all[index];
  const b = all[swapWith];
  const kv = getClient();
  if (!kv) return;
  await kv.hset(BANNERS_KEY, {
    [a.id]: { ...a, order: b.order },
    [b.id]: { ...b, order: a.order },
  });
}

export async function deleteVitrineBanner(id: string): Promise<void> {
  const kv = getClient();
  if (kv) await kv.hdel(BANNERS_KEY, id);
}
