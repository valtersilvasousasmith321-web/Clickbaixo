import type { MetadataRoute } from "next";

const SITE_URL = "https://clickbaixo.com.br";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /admin é o painel; /api/ são rotas de backend sem conteúdo pra
        // indexar; /vip/area é a área logada/privada de cada assinante;
        // /marketplace/vender/produtos e /vender/pedidos são páginas
        // privadas de cada vendedor (acesso só por link com ?seller=id,
        // sem login) — nenhuma dessas deve aparecer em busca.
        disallow: [
          "/admin",
          "/api/",
          "/vip/area",
          "/marketplace/vender/produtos",
          "/marketplace/vender/pedidos",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
