import type { Metadata } from "next";
import Link from "next/link";
import { ZODIAC_SIGNS, formatDateLabelPtBr } from "@/lib/horoscope";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import { TopBannerAd, BottomBannerAd, ADSTERRA } from "@/components/HoroscopeAds";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import { BrandMarkIcon, StarIcon } from "@/components/icons";
import { SITE_URL, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const hoje = formatDateLabelPtBr(new Date());
  const title = `Horóscopo de Hoje (${hoje}) — Todos os 12 Signos | Clickbaixo`;
  const description = `Horóscopo grátis atualizado hoje, ${hoje}: amor, dinheiro e trabalho, saúde e humor, conselho do dia e compatibilidade pros 12 signos do zodíaco. Veja também a previsão da semana e do mês. Sem cadastro.`;
  return {
    title,
    description,
    keywords: [
      "horóscopo de hoje",
      "horóscopo grátis",
      "signos do zodíaco",
      "previsão do dia",
      "horóscopo da semana",
      "horóscopo do mês",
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

      <TopBannerAd />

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
          o que evitar e quem combina mais com você hoje — e também a previsão da semana e do
          mês inteiros.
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
            scriptSrc={`https://bauval.org/22/${ADSTERRA.square.key}`}
          />
        </div>

        <div className="max-w-2xl">
          <h2 className="font-bold text-[#16181b] text-base sm:text-lg mb-2">
            Como funciona o horóscopo do dia, da semana e do mês
          </h2>
          <p className="text-[#16181b]/85 text-sm leading-relaxed mb-3">
            Cada signo tem uma previsão própria pra hoje, dividida em amor, dinheiro e trabalho,
            saúde e humor, além de um conselho do dia, o que vale evitar e com qual outro signo a
            combinação tende a funcionar melhor hoje. Tudo isso atualiza sozinho todo dia, sem
            precisar de ninguém mexendo em nada — então vale a pena voltar amanhã e ver o que muda.
          </p>
          <p className="text-[#16181b]/85 text-sm leading-relaxed mb-3">
            Além da previsão diária, cada signo também tem uma versão pra semana inteira (com o
            melhor dia pra tomar decisões) e uma versão pro mês inteiro (com a melhor semana do
            mês) — assim dá pra se planejar com mais antecedência, não só olhar o dia de hoje.
          </p>
          <p className="text-[#16181b]/85 text-sm leading-relaxed">
            Não sabe o seu signo de cabeça? Olha a data de nascimento ao lado do nome de cada um
            na lista acima — ela mostra exatamente o período de cada signo, do primeiro ao
            último dia.
          </p>
        </div>
      </main>

      <BottomBannerAd />

      <SiteFooter />
    </div>
  );
}
