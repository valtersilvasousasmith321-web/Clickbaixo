import type { Metadata } from "next";
import Link from "next/link";
import { ZODIAC_SIGNS, formatDateLabelPtBr } from "@/lib/horoscope";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import { BrandMarkIcon, StarIcon } from "@/components/icons";
import { SITE_URL, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  square: { key: "11cc98364254e7ad3808c8caa67068ad", width: 300, height: 250 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

export function generateMetadata(): Metadata {
  const hoje = formatDateLabelPtBr(new Date());
  const title = `Horóscopo de Hoje (${hoje}) — Todos os 12 Signos | Clickbaixo`;
  const description = `Horóscopo grátis atualizado hoje, ${hoje}: amor, dinheiro e trabalho, saúde e humor, conselho do dia e compatibilidade pros 12 signos do zodíaco. Sem cadastro.`;
  return {
    title,
    description,
    keywords: [
      "horóscopo de hoje",
      "horóscopo grátis",
      "signos do zodíaco",
      "previsão do dia",
      "horóscopo amor trabalho dinheiro",
    ],
    alternates: { canonical: `${SITE_URL}/horoscopo` },
    openGraph: { title, description, url: `${SITE_URL}/horoscopo`, siteName: "Clickbaixo", locale: "pt_BR", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

export default function HoroscopoIndexPage() {
  const hoje = formatDateLabelPtBr(new Date());

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: "Horóscopo", url: `${SITE_URL}/horoscopo` },
  ]);

  return (
    <div className="flex-1 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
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

      <div className="hidden sm:flex justify-center pt-4">
        <AdSlotAdsterra
          width={ADSTERRA.topDesktop.width}
          height={ADSTERRA.topDesktop.height}
          adKey={ADSTERRA.topDesktop.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
        />
      </div>
      <div className="sm:hidden flex justify-center pt-3">
        <AdSlotAdsterra
          width={ADSTERRA.topMobile.width}
          height={ADSTERRA.topMobile.height}
          adKey={ADSTERRA.topMobile.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
        />
      </div>

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-8">
        <div className="flex items-center gap-2 mb-3">
          <StarIcon className="w-6 h-6 text-[var(--theme-primary)]" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight">
            Horóscopo de Hoje
          </h1>
        </div>
        <p className="text-[#16181b]/85 text-sm sm:text-base leading-relaxed max-w-2xl mb-1">
          Amor, trabalho, dinheiro e saúde — atualizado todo dia pros 12 signos. Hoje é dia{" "}
          {hoje}.
        </p>
        <p className="text-[#16181b]/70 text-xs sm:text-sm mb-8">
          Escolha o seu signo abaixo pra ver a previsão completa de hoje, com conselho do dia,
          o que evitar e quem combina mais com você hoje.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-8">
          {ZODIAC_SIGNS.map((sign) => (
            <Link
              key={sign.slug}
              href={`/horoscopo/${sign.slug}`}
              className="guide-card rounded-2xl p-4 flex flex-col items-center text-center gap-1.5"
            >
              <span className="text-3xl leading-none">{sign.symbol}</span>
              <span className="font-bold text-[#16181b] text-sm sm:text-base">{sign.name}</span>
              <span className="text-[#16181b]/65 text-xs">{sign.dateRangeLabel}</span>
            </Link>
          ))}
        </div>

        <div className="flex justify-center mb-8">
          <AdSlotAdsterra
            width={ADSTERRA.square.width}
            height={ADSTERRA.square.height}
            adKey={ADSTERRA.square.key}
            scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.square.key}`}
          />
        </div>

        <div className="max-w-2xl">
          <h2 className="font-bold text-[#16181b] text-base sm:text-lg mb-2">
            Como funciona o horóscopo do dia
          </h2>
          <p className="text-[#16181b]/85 text-sm leading-relaxed mb-3">
            Cada signo tem uma previsão própria pra hoje, dividida em amor, dinheiro e trabalho,
            saúde e humor, além de um conselho do dia, o que vale evitar e com qual outro signo a
            combinação tende a funcionar melhor hoje. Tudo isso atualiza sozinho todo dia, sem
            precisar de ninguém mexendo em nada — então vale a pena voltar amanhã e ver o que muda.
          </p>
          <p className="text-[#16181b]/85 text-sm leading-relaxed">
            Não sabe o seu signo de cabeça? Olha a data de nascimento ao lado do nome de cada um
            na lista acima — ela mostra exatamente o período de cada signo, do primeiro ao
            último dia.
          </p>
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
