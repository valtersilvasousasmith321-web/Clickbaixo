import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Clickbaixo — Ofertas de verdade",
    short_name: "Clickbaixo",
    description:
      "Ofertas de eletrônicos, celulares e eletrodomésticos com preços realmente baixos, direto da Amazon, do Mercado Livre, da AliExpress e do Magalu.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1729",
    theme_color: "#0f1729",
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
