import Link from "next/link";
import type { ReactNode } from "react";

export default function LegalLayout({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <div className="flex-1 flex flex-col">
      <header className="px-6 py-8 max-w-3xl mx-auto w-full">
        <Link href="/" className="text-accent text-sm font-semibold hover:underline">
          ← Voltar para o Clickbaixo
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] mt-4">{title}</h1>
        <p className="text-[#16181b]/60 text-xs mt-1">Última atualização: {updatedAt}</p>
      </header>

      <main id="conteudo-principal" className="flex-1 px-6 pb-16 max-w-3xl mx-auto w-full">
        <div className="legal-content text-[#16181b]/75 text-sm leading-relaxed flex flex-col gap-4">
          {children}
        </div>
      </main>
    </div>
  );
}
