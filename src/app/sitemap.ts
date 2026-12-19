import type { MetadataRoute } from "next";
import { getActiveOffers } from "@/lib/offers";
import { CATEGORY_ORDER } from "@/lib/categories";
import { COLLECTIONS } from "@/lib/collections";
import { GUIDES, getGuideOffers } from "@/lib/guides";
import { ZODIAC_SIGNS } from "@/lib/horoscope";

const SITE_URL = "https://clickbaixo.com.br";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const offers = await getActiveOffers();

  // Só lista no sitemap as categorias que têm pelo menos uma oferta —
  // uma categoria vazia dá 404 (ver /categoria/[slug]/page.tsx), e não
  // faz sentido mandar o Google indexar uma página que não existe.
  const categoryUrls = CATEGORY_ORDER.filter((key) =>
    offers.some((o) => o.category === key)
  ).map((key) => ({
    url: `${SITE_URL}/categoria/${key}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  // Mesma lógica pra coleções temáticas (Black Friday, Natal etc.): só
  // entra no sitemap quem tem pelo menos uma oferta marcada com a tag.
  const collectionUrls = COLLECTIONS.filter((c) =>
    offers.some((o) => o.tags?.includes(c.slug))
  ).map((c) => ({
    url: `${SITE_URL}/colecao/${c.slug}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));

  // Guias de compra (conteúdo evergreen, ver lib/guides.ts): mesma regra —
  // só entra no sitemap quem já tem produto de verdade encaixando no
  // critério (categoria + teto de preço).
  const guideUrls = GUIDES.filter((g) => getGuideOffers(g, offers).length > 0).map((g) => ({
    url: `${SITE_URL}/guia/${g.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Página individual de cada oferta (existe pra compartilhamento mostrar a
  // foto do produto) — também vale a pena indexar, já que é conteúdo único
  // por produto.
  const offerUrls = offers.map((o) => ({
    url: `${SITE_URL}/oferta/${o.id}`,
    lastModified: new Date(o.createdAt),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Horóscopo: conteúdo sempre presente (não depende de ter oferta
  // nenhuma), então entra direto no sitemap — a página muda de conteúdo
  // todo dia, daí changeFrequency "daily".
  const horoscopoUrls = ZODIAC_SIGNS.map((s) => ({
    url: `${SITE_URL}/horoscopo/${s.slug}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.6,
  }));

  // Mesma lógica das páginas diárias, só que o conteúdo só muda por
  // semana/mês — changeFrequency reflete isso.
  const horoscopoSemanaUrls = ZODIAC_SIGNS.map((s) => ({
    url: `${SITE_URL}/horoscopo/${s.slug}/semana`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.5,
  }));

  const horoscopoMesUrls = ZODIAC_SIGNS.map((s) => ({
    url: `${SITE_URL}/horoscopo/${s.slug}/mes`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/guia`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/horoscopo`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/calculadora`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/perfil-de-compras`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...categoryUrls,
    ...collectionUrls,
    ...guideUrls,
    ...horoscopoUrls,
    ...horoscopoSemanaUrls,
    ...horoscopoMesUrls,
    ...offerUrls,
    {
      url: `${SITE_URL}/politica-de-privacidade`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/termos-de-uso`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/acessibilidade`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
