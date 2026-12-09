import Link from "next/link";
import type { ReactNode } from "react";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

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

      <div className="hidden sm:block">
        <AdSlotAdsterra
          width={ADSTERRA.bottomDesktop.width}
          height={ADSTERRA.bottomDesktop.height}
          adKey={ADSTERRA.bottomDesktop.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
        />
      </div>
      <div className="sm:hidden">
        <AdSlotAdsterra
          width={ADSTERRA.bottomMobile.width}
          height={ADSTERRA.bottomMobile.height}
          adKey={ADSTERRA.bottomMobile.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
        />
      </div>
    </div>
  );
}
