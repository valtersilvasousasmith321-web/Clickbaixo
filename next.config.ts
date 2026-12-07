import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
      },
      {
        // Fotos de produtos do Mercado Livre (afiliados) — eles servem as
        // imagens em vários subdomínios (http1, http2, http3...), daí o
        // wildcard em vez de fixar um só.
        protocol: "https",
        hostname: "*.mlstatic.com",
      },
      {
        // Fotos de produtos do AliExpress (afiliados).
        protocol: "https",
        hostname: "ae-pic-a1.aliexpress-media.com",
      },
      {
        // Fotos de produtos do Magalu (Influenciador Magalu / Magazine
        // Você) — CDN própria da Magazine Luiza, também com vários
        // subdomínios possíveis, daí o wildcard igual fizemos pro Mercado
        // Livre. Sem isso o Next bloqueia a imagem (não é erro de link
        // quebrado de verdade, é o otimizador de imagem recusando um
        // domínio que não está na lista).
        protocol: "https",
        hostname: "*.mlcdn.com.br",
      },
      {
        // Fotos de produtos da Shopee (afiliados) — a CDN deles serve as
        // imagens em vários subdomínios de susercontent.com (ex.:
        // down-br.img.susercontent.com), daí o wildcard igual fizemos pro
        // Mercado Livre e pro Magalu.
        protocol: "https",
        hostname: "*.susercontent.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Impede que o site seja carregado dentro de um <iframe> em outro
          // domínio (proteção contra clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          // Impede que o navegador "adivinhe" o tipo de um arquivo servido.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Não vaza a URL completa de origem ao sair pra outro site.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Desliga APIs sensíveis do navegador que o site não usa.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Força HTTPS em toda visita futura (inclusive subdomínios), mesmo
          // que alguém digite ou clique num link http:// antigo — a Vercel já
          // só serve HTTPS, isso é um reforço de baixo custo e sem risco de
          // quebrar nada.
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
