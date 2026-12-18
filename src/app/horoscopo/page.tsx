import type { Metadata } from "next";
import Link from "next/link";
import { ZODIAC_SIGNS, formatDateLabelPtBr } from "@/lib/horoscope";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import { BrandMarkIcon, StarIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

export const metadata: Metadata = {
  title: "Horóscopo de Hoje — Todos os Signos | Clickbaixo",
  description:
    "Horóscopo grátis atualizado todo dia: amor, trabalho, dinheiro e saúde pra todos os 12 signos. Escolha o seu e confira o dia de hoje.",
  alternates: { canonical: `${SITE_URL}/horoscopo` },
};

export default function HoroscopoIndexPage() {
  const hoje = formatDateLabelPtBr(new Date());

  return (
    <div className="flex-1 flex flex-col">
      <ViewTracker />

      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
          <Link
            href="/"
            className="ml-auto text-white/60 hover:text-white text-xs sm:text-sm font-medium"
          >
            Ver todas as categorias
          </Link>
        </div>
      </nav>

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-10">
        <div className="flex items-center gap-2 mb-3">
          <StarIcon className="w-6 h-6 text-[var(--theme-primary)]" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight">
            Horóscopo de Hoje
          </h1>
        </div>
        <p className="text-[#16181b]/70 text-sm sm:text-base leading-relaxed max-w-2xl mb-1">
          Amor, trabalho, dinheiro e saúde — atualizado todo dia pros 12 signos. Hoje é dia{" "}
          {hoje}.
        </p>
        <p className="text-[#16181b]/50 text-xs sm:text-sm mb-8">
          Escolha o seu signo abaixo pra ver a previsão completa de hoje.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {ZODIAC_SIGNS.map((sign) => (
            <Link
              key={sign.slug}
              href={`/horoscopo/${sign.slug}`}
              className="guide-card rounded-2xl p-4 flex flex-col items-center text-center gap-1.5"
            >
              <span className="text-3xl leading-none">{sign.symbol}</span>
              <span className="font-bold text-[#16181b] text-sm sm:text-base">{sign.name}</span>
              <span className="text-[#16181b]/50 text-xs">{sign.dateRangeLabel}</span>
            </Link>
          ))}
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

      <SiteFooter />
    </div>
  );
}
