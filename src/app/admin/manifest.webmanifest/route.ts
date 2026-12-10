import { NextResponse } from "next/server";

// Manifest PWA dedicado só pro painel admin — separado do manifest.ts da raiz
// (que é do site público). Serve como rota manual (em vez do arquivo de
// convenção manifest.ts) porque a convenção de metadata do Next só gera a
// extensão ".webmanifest" automaticamente pro manifest da raiz do app;
// dentro de uma subpasta como /admin ela não aplica a mesma extensão, então
// uma Route Handler explícita garante o content-type e a URL certos.
//
// Com start_url apontando direto pra /admin, ao usar "Adicionar à tela
// inicial" / "Instalar app" no Chrome do celular a partir da página do
// admin, o ícone instalado abre direto no painel — sem passar pela home do
// site nem pelo navegador normal (abre em janela própria, sem barra de
// endereço).
export function GET() {
  return NextResponse.json(
    {
      name: "Clickbaixo — Painel Admin",
      short_name: "CB Admin",
      description: "Painel administrativo do Clickbaixo.",
      start_url: "/admin",
      scope: "/admin",
      display: "standalone",
      background_color: "#14161a",
      theme_color: "#14161a",
      lang: "pt-BR",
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
    },
    {
      headers: {
        "Content-Type": "application/manifest+json",
      },
    }
  );
}
