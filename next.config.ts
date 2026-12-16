import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Desliga os arquivos "AGENTS.md" que o próprio `next dev` gera/recria
  // automaticamente com instruções voltadas pra IAs (regras do framework,
  // lembretes de upgrade, pedido de feedback). O Valter não quer nenhum
  // arquivo nesse estilo sendo criado/reescrito sozinho no projeto — com
  // isso desligado, o `next dev` não cria nem recria o AGENTS.md, e se ele
  // já existir localmente é removido automaticamente na próxima vez que
  // rodar `next dev`. Isso só afeta o ambiente de desenvolvimento local
  // (`next dev`); não roda em build/produção na Vercel.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    agentFeedback: false,
  },
  images: {
    // Desligado temporariamente (09/12/2026): o otimizador de imagens da
    // Vercel (/_next/image) começou a dar erro em QUALQUER imagem externa,
    // inclusive fotos antigas que já funcionavam há dias — sinal clássico
    // de ter estourado a cota mensal de "Image Optimization" do plano da
    // Vercel. Com unoptimized:true o Next para de passar as fotos pelo
    // otimizador e serve o link original da Amazon/Mercado Livre/AliExpress/
    // Magalu/Shopee direto, sem depender dessa cota — assim as fotos voltam
    // a aparecer imediatamente. Custo: perde o redimensionamento/compressão
    // automática (fotos um pouco mais pesadas pro visitante carregar). Depois
    // que o Valter conferir no painel da Vercel (Usage → Image Optimization)
    // se a cota resetou ou se precisa de upgrade de plano, dá pra reverter
    // isso (apagar essa linha) com segurança.
    unoptimized: true,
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
