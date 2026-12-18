import { NextResponse } from "next/server";

// Manifest PWA dedicado só pro painel admin — separado do manifest.ts da raiz
// (que é do site público). Serve como rota manual (em vez do arquivo de
// convenção manifest.ts) porque a convenção de metadata do Next só gera a
// extensão ".webmanifest" automaticamente pro manifest da raiz do app;
// dentro de uma subpasta como /admin ela não aplica a mesma extensão, então
// uma Route Handler explícita garante o content-type e a URL certos.
//
// Com start_url apontando direto pra /admin, ao usar "Adicionar à tela
// inicial" no Chrome do celular a partir da página do admin, o ícone
// instalado abre direto no painel — sem passar pela home do site.
//
// "display": "browser" (de propósito, em vez de "standalone"): testamos com
// "standalone" + um "id" próprio, mas na prática o Android ainda juntou os
// dois atalhos num só (sumiu o app do site quando o do admin foi instalado)
// — é uma limitação de verdade do jeito que o Android ainda trata apps
// instalados do mesmo domínio, não um bug daqui. Com "browser", o Chrome
// não tenta mais "instalar" o admin como um app de verdade (só cria um
// atalho/favorito que abre no navegador, com a barra de endereço aparecendo)
// — isso tira esse app da disputa de vez, então ele nunca mais entra em
// conflito com o app do site público. Se um dia você quiser os dois 100%
// "sem navegador aparecendo" ao mesmo tempo, o jeito garantido é o admin
// morar num sub-endereço próprio (ex. admin.clickbaixo.com.br), que exige
// mexer no DNS do domínio — isso aí eu não consigo fazer sozinho.
export function GET() {
  return NextResponse.json(
    {
      // O campo "id" dá uma identidade própria pra esse app instalável,
      // diferente do app do site público (que tem "id": "/" no manifest da
      // raiz) — sem isso, o Android/Chrome pode entender que o /admin é só
      // parte do mesmo app já instalado (scope de "/" do manifest público
      // inclui "/admin") e reaproveitar o mesmo atalho em vez de criar um
      // segundo ícone separado.
      id: "/admin",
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
