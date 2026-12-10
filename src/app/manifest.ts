import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    // Identidade própria desse app instalável, diferente da do painel admin
    // (que tem "id": "/admin" no manifest dele) — garante que os dois
    // fiquem como atalhos separados na tela inicial do celular, mesmo os
    // dois sendo do mesmo domínio.
    id: "/",
    name: "Clickbaixo — Ofertas de verdade",
    short_name: "Clickbaixo",
    description:
      "Ofertas de eletrônicos, celulares e eletrodomésticos com preços realmente baixos, direto da Amazon, do Mercado Livre, da AliExpress, do Magalu e da Shopee.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // Mesmo "fundo escuro de marca" usado no rodapé/nav do site (--dark-surface
    // em globals.css) — antes era um azul-marinho (#0f1729) que não batia com
    // nenhuma cor real do site.
    background_color: "#14161a",
    theme_color: "#14161a",
    lang: "pt-BR",
    categories: ["shopping"],
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
