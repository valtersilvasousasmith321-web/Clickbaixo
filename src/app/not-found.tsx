import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main
      id="conteudo-principal"
      className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24 max-w-xl mx-auto w-full"
    >
      <span className="text-7xl mb-4" aria-hidden="true">
        🔎
      </span>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
        Essa oferta já saiu do ar
      </h1>
      <p className="text-white/70 mb-8">
        A página que você tentou acessar não existe ou foi removida. Mas
        calma, tem muita oferta boa esperando você na página inicial.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-xl px-6 py-3 font-bold transition-transform hover:scale-105 active:scale-95"
        style={{
          backgroundColor: "var(--theme-primary)",
          color: "var(--theme-text-on-primary)",
        }}
      >
        Ver ofertas
      </Link>
    </main>
  );
}
