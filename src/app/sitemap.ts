import type { MetadataRoute } from "next";
import { getOffers } from "@/lib/offers";
import { CATEGORY_ORDER } from "@/lib/categories";

const SITE_URL = "https://clickbaixo.com.br";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const offers = await getOffers();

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

  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...categoryUrls,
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
