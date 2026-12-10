import type { Metadata } from "next";

// Layout próprio só pra ter metadata específica do /admin (o page.tsx dessa
// pasta é "use client", e só um Server Component como esse layout pode
// exportar `metadata`). O campo `manifest` aqui sobrescreve, só nas páginas
// dentro de /admin, o manifest.webmanifest da raiz (que é do site público)
// pelo manifest dedicado do painel — é isso que faz o "Adicionar à tela
// inicial"/"Instalar" no celular virar um atalho/app próprio que abre direto
// no admin, com nome e ícone diferentes do site principal.
export const metadata: Metadata = {
  title: "Painel Admin",
  manifest: "/admin/manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
