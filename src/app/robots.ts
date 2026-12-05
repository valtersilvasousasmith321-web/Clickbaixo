import type { MetadataRoute } from "next";

const SITE_URL = "https://clickbaixo.com.br";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /admin é o painel; /api/ são rotas de backend sem conteúdo pra
        // indexar; /vip/area é a área logada/privada de cada assinante —
        // nenhum dos três deve aparecer em busca.
        disallow: ["/admin", "/api/", "/vip/area"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
