import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ZODIAC_SIGNS,
  getZodiacSign,
  getDailyHoroscope,
  getSignProfile,
} from "@/lib/horoscope";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import HoroscopoTabs from "@/components/HoroscopoTabs";
import { TopBannerAd, BottomBannerAd, SidebarAd, InContentAd } from "@/components/HoroscopeAds";
import { ArrowRightIcon, BrandMarkIcon } from "@/components/icons";
import { SITE_URL, buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ signo: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ signo: string }>;
}): Promise<Metadata> {
  const { signo } = await params;
  const sign = getZodiacSign(signo);
  if (!sign) return {};

  const horoscopo = getDailyHoroscope(signo);
  const hoje = horoscopo?.dateLabel;

  const url = `${SITE_URL}/horoscopo/${signo}`;
  const title = `Horóscopo de ${sign.name} Hoje (${hoje}) — Amor, Dinheiro e Trabalho | Clickbaixo`;
  const description = `Horóscopo de ${sign.name} atualizado hoje, ${hoje}: amor, dinheiro e trabalho, saúde e humor, conselho do dia, o que evitar e compatibilidade com os outros signos. Previsão grátis, sem cadastro.`;
  const keywords = [
    `horóscopo de ${sign.name.toLowerCase()}`,
    `horóscopo ${sign.name.toLowerCase()} hoje`,
    `signo de ${sign.name.toLowerCase()}`,
    `previsão ${sign.name.toLowerCase()}`,
    "horóscopo do dia",
    "horóscopo grátis",
  ];
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Clickbaixo",
      locale: "pt_BR",
      type: "article",
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function HoroscopoSignoPage({
  params,
}: {
  params: Promise<{ signo: string }>;
}) {
  const { signo } = await params;
  const sign = getZodiacSign(signo);
  if (!sign) notFound();

  const horoscopo = getDailyHoroscope(signo);
  if (!horoscopo) notFound();

  const otherSigns = ZODIAC_SIGNS.filter((s) => s.slug !== signo);
  const profile = getSignProfile(signo);
  const compatibleSigns = profile
    ? profile.signosCompativeisSlugs.map((s) => getZodiacSign(s)).filter((s): s is NonNullable<typeof s> => !!s)
    : [];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: "Horóscopo", url: `${SITE_URL}/horoscopo` },
    { name: sign.name, url: `${SITE_URL}/horoscopo/${signo}` },
  ]);

  const faqItems = [
    {
      pergunta: `O horóscopo de ${sign.name} muda todo dia?`,
      resposta: `Sim. A previsão de ${sign.name} é recalculada automaticamente todos os dias, cobrindo amor, dinheiro e trabalho, saúde e humor, conselho do dia e compatibilidade — por isso vale voltar amanhã para ver o que muda.`,
    },
    {
      pergunta: `Qual é o período e o elemento do signo de ${sign.name}?`,
      resposta: `${sign.name} vai de ${sign.dateRangeLabel} e tem o elemento ${sign.element}.`,
    },
    {
      pergunta: `O horóscopo de ${sign.name} é gratuito?`,
      resposta: `Sim, a previsão diária de ${sign.name} no Clickbaixo é totalmente grátis e não exige cadastro ou login.`,
    },
    {
      pergunta: `Com qual signo ${sign.name} combina mais hoje?`,
      resposta: `Hoje, ${sign.name} combina mais com ${horoscopo.compatibilidade.sign.name}. Essa combinação muda diariamente, então vale conferir de novo amanhã.`,
    },
  ];

  const faqJsonLd = buildFaqJsonLd(
    faqItems.map((item) => ({ question: item.pergunta, answer: item.resposta }))
  );

  return (
    <div className="flex-1 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <ViewTracker />

      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
          <Link
            href="/horoscopo"
            className="ml-auto text-white/60 hover:text-white text-xs sm:text-sm font-medium"
          >
            Ver todos os signos
          </Link>
        </div>
      </nav>

      <TopBannerAd />

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-8 flex gap-8">
        <div className="flex-1 min-w-0 max-w-3xl">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-4xl leading-none">{sign.symbol}</span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight">
                {sign.name}
              </h1>
              <p className="text-[#16181b]/65 text-xs sm:text-sm">
                {sign.dateRangeLabel} · Elemento {sign.element}
              </p>
            </div>
          </div>
          <p className="text-[#16181b]/70 text-sm mb-4">Horóscopo de hoje, {horoscopo.dateLabel}</p>

          <HoroscopoTabs slug={signo} active="dia" />

          <div className="rounded-2xl p-5 sm:p-6 mb-5 bg-[var(--theme-primary)]/5 border border-[var(--theme-primary)]/15">
            <p className="text-[#16181b] text-sm sm:text-base leading-relaxed font-medium">
              {horoscopo.geral}
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 mb-7">
            <div className="rounded-xl p-4 bg-[#16181b]/[0.03] border border-[#16181b]/10 text-center">
              <p className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-1">Energia</p>
              <p className="text-[var(--theme-primary)] font-extrabold text-lg">{horoscopo.energiaLabel}</p>
            </div>
            <div className="rounded-xl p-4 bg-[#16181b]/[0.03] border border-[#16181b]/10 text-center">
              <p className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-1">Número da sorte</p>
              <p className="text-[var(--theme-primary)] font-extrabold text-lg">{horoscopo.numeroSorte}</p>
            </div>
            <div className="rounded-xl p-4 bg-[#16181b]/[0.03] border border-[#16181b]/10 text-center">
              <p className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-1">Cor da sorte</p>
              <p className="text-[var(--theme-primary)] font-extrabold text-lg">{horoscopo.corSorte}</p>
            </div>
          </div>

          <div className="flex flex-col gap-5 mb-3">
            <div>
              <h2 className="section-label mb-1.5">Amor</h2>
              <p className="text-[#16181b]/85 text-sm leading-relaxed">{horoscopo.amor}</p>
            </div>
            <div>
              <h2 className="section-label mb-1.5">Dinheiro e Trabalho</h2>
              <p className="text-[#16181b]/85 text-sm leading-relaxed">{horoscopo.dinheiroTrabalho}</p>
            </div>
          </div>

          <InContentAd />

          <div className="flex flex-col gap-5 mb-3">
            <div>
              <h2 className="section-label mb-1.5">Saúde e Humor</h2>
              <p className="text-[#16181b]/85 text-sm leading-relaxed">{horoscopo.saudeHumor}</p>
            </div>
            <div>
              <h2 className="section-label mb-1.5">Conselho do Dia</h2>
              <p className="text-[#16181b]/85 text-sm leading-relaxed">{horoscopo.conselhoDia}</p>
            </div>
            <div>
              <h2 className="section-label mb-1.5">Evite Hoje</h2>
              <p className="text-[#16181b]/85 text-sm leading-relaxed">{horoscopo.evitarHoje}</p>
            </div>
          </div>

          <div className="rounded-2xl p-5 mb-8 bg-[#16181b]/[0.03] border border-[#16181b]/10">
            <h2 className="section-label mb-2">
              Combina mais hoje com {horoscopo.compatibilidade.sign.name}
              <span className="text-base leading-none font-normal normal-case tracking-normal text-[#16181b]/55">
                {horoscopo.compatibilidade.sign.symbol}
              </span>
            </h2>
            <p className="text-[#16181b]/85 text-sm leading-relaxed">
              Entre {sign.name} e {horoscopo.compatibilidade.sign.name}, {horoscopo.compatibilidade.texto}
            </p>
          </div>

          <InContentAd />

          {profile && (
            <div className="mb-8">
              <h2 className="section-label mb-3">Sobre o signo de {sign.name}</h2>
              <div className="rounded-2xl p-5 sm:p-6 bg-[#16181b]/[0.03] border border-[#16181b]/10">
                <p className="text-[#16181b]/85 text-sm leading-relaxed mb-4">{profile.descricao}</p>
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-1.5">Pontos fortes</p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.pontosFortes.map((trait) => (
                        <span
                          key={trait}
                          className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--theme-primary)]/10 text-[var(--theme-primary)]"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-1.5">Pontos de atenção</p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.pontosFracos.map((trait) => (
                        <span
                          key={trait}
                          className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#16181b]/[0.06] text-[#16181b]/75"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm pt-3 border-t border-[#16181b]/10">
                  <p className="text-[#16181b]/70">
                    Planeta regente: <span className="font-bold text-[#16181b]">{profile.planetaRegente}</span>
                  </p>
                  <p className="text-[#16181b]/70">
                    Elemento: <span className="font-bold text-[#16181b]">{sign.element}</span>
                  </p>
                  <p className="text-[#16181b]/70 flex items-center gap-1.5 flex-wrap">
                    Combina bem com:{" "}
                    {compatibleSigns.map((s, i) => (
                      <span key={s.slug}>
                        <Link href={`/horoscopo/${s.slug}`} className="font-bold text-[var(--theme-primary)] hover:underline">
                          {s.name}
                        </Link>
                        {i < compatibleSigns.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mb-8">
            <h2 className="section-label mb-3">Perguntas frequentes sobre {sign.name}</h2>
            <div className="flex flex-col divide-y divide-[#16181b]/10 rounded-2xl border border-[#16181b]/10 overflow-hidden">
              {faqItems.map((item) => (
                <div key={item.pergunta} className="p-4 sm:p-5 bg-white">
                  <p className="font-bold text-[#16181b] text-sm mb-1">{item.pergunta}</p>
                  <p className="text-[#16181b]/85 text-sm leading-relaxed">{item.resposta}</p>
                </div>
              ))}
            </div>
          </div>

          <InContentAd />

          <h2 className="section-label mb-3">Outros signos</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-8">
            {otherSigns.map((s) => (
              <Link
                key={s.slug}
                href={`/horoscopo/${s.slug}`}
                className="rounded-xl py-2.5 px-2 flex flex-col items-center gap-0.5 bg-[#16181b]/[0.03] border border-[#16181b]/10 hover:bg-[#16181b]/[0.06] transition-colors"
              >
                <span className="text-xl leading-none">{s.symbol}</span>
                <span className="text-[#16181b]/75 text-xs font-semibold">{s.name}</span>
              </Link>
            ))}
          </div>

          <blockquote className="border-l-4 border-[var(--theme-primary)] pl-4 py-1 mb-5 text-[#16181b]/85 text-sm italic leading-relaxed">
            “{horoscopo.fraseCompartilhar}”
          </blockquote>

          <div className="flex flex-wrap items-center gap-3">
            <ShareWhatsApp
              text={`Horóscopo de ${sign.name} hoje, ${horoscopo.dateLabel}:\n"${horoscopo.fraseCompartilhar}"\n\nVeja a previsão completa: ${SITE_URL}/horoscopo/${signo}`}
            />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)]"
            >
              Ver ofertas do dia no Clickbaixo
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <SidebarAd />
      </main>

      <BottomBannerAd />

      <SiteFooter />
    </div>
  );
}
