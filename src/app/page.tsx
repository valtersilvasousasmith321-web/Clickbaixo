import { getActiveTheme } from "@/lib/themes";
import { getOffers, Offer } from "@/lib/offers";
import { getClickCounts } from "@/lib/stats";
import { SITE_INFO } from "@/lib/site-info";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import {
  FlameIcon,
  CheckBadgeIcon,
  LockIcon,
  BoltIcon,
  ClockIcon,
  WhatsAppIcon,
  ChevronDownIcon,
} from "@/components/icons";
import { Fragment } from "react";
import Link from "next/link";
import ViewTracker from "@/components/ViewTracker";
import SearchFilter from "@/components/SearchFilter";
import SubscribeSection from "@/components/SubscribeSection";
import SiteFooter from "@/components/SiteFooter";
import { Section, discountPercent } from "@/components/OfferSection";
import PrimeBanner from "@/components/PrimeBanner";
import { CATEGORY_LABELS, CATEGORY_CLASS, CATEGORY_ORDER, CATEGORY_DESCRIPTIONS } from "@/lib/categories";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { cookies } from "next/headers";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";

export const dynamic = "force-dynamic";

// Blocos de anúncio da Adsterra — rede exclusiva do site (a Advertica foi
// removida). Gerados no painel da Adsterra para clickbaixo.com.br, formato
// "Banner", sem anúncios de conteúdo adulto.
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  midFeed: { key: "11cc98364254e7ad3808c8caa67068ad", width: 300, height: 250 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

const SITE_URL = "https://clickbaixo.com.br";

function buildOffersJsonLd(offers: Offer[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: offers.slice(0, 50).map((offer, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: offer.title,
        image: offer.imageUrl || undefined,
        url: `${SITE_URL}/#oferta-${offer.id}`,
        offers: {
          "@type": "Offer",
          priceCurrency: "BRL",
          price: offer.priceNew.toFixed(2),
          availability: "https://schema.org/InStock",
          url: offer.affiliateUrl,
          seller: {
            "@type": "Organization",
            name: "Amazon.com.br",
          },
        },
      },
    })),
  };
}

const FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "O Clickbaixo vende os produtos?",
    answer:
      "Não. O Clickbaixo é um site de curadoria de ofertas — todo produto é vendido e entregue diretamente pela Amazon Brasil. A gente só encontra e organiza os melhores preços pra você.",
  },
  {
    question: "Por que o preço às vezes muda depois que eu clico?",
    answer:
      "Os preços e a disponibilidade são definidos pela Amazon e podem mudar a qualquer momento, inclusive logo depois que uma oferta é publicada aqui. Por isso sempre confira o valor final na página do produto antes de finalizar a compra.",
  },
  {
    question: "É seguro comprar pelos links do site?",
    answer:
      "Sim. Os links levam direto para a página oficial do produto na Amazon.com.br — a compra, o pagamento e a entrega acontecem inteiramente dentro do site da Amazon, com a mesma segurança de sempre.",
  },
  {
    question: "O Clickbaixo ganha alguma coisa com isso?",
    answer:
      "Sim: participamos do Programa de Associados da Amazon e recebemos uma pequena comissão por compras qualificadas feitas através dos nossos links, sem nenhum custo adicional para você.",
  },
  {
    question: "Com que frequência novas ofertas são adicionadas?",
    answer:
      "Todos os dias. A curadoria é manual — cada oferta é conferida antes de entrar no site, por isso o ritmo pode variar, mas o catálogo é atualizado com frequência.",
  },
];

function buildFaqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export default async function Home() {
  const theme = getActiveTheme();
  const offers = await getOffers();
  const clickCounts = await getClickCounts();

  // Assinante VIP ativo não vê anúncio — é um dos benefícios do plano.
  const cookieStore = await cookies();
  const vipEmail = await getVipSessionEmail(cookieStore.get("vip_session")?.value);
  const vipAccount = vipEmail ? await getVipAccount(vipEmail) : null;
  const isVip = vipAccount?.status === "ativo";

  const destaques = [...offers]
    .filter((o) => discountPercent(o) > 0)
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 8);

  const byCategory = CATEGORY_ORDER.map((key) => ({
    key,
    label: CATEGORY_LABELS[key],
    Icon: CATEGORY_ICONS[key],
    colorClass: CATEGORY_CLASS[key],
    description: CATEGORY_DESCRIPTIONS[key],
    items: offers
      .filter((o) => o.category === key)
      .sort((a, b) => discountPercent(b) - discountPercent(a)),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex-1 flex flex-col">
      {offers.length > 0 && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            // Escapa "</" pra um título de oferta nunca poder fechar a tag
            // <script> antes da hora (ex.: um título com "</script>" dentro).
            __html: JSON.stringify(buildOffersJsonLd(offers)).replace(/<\//g, "<\\/"),
          }}
        />
      )}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(FAQ_ITEMS)).replace(/<\//g, "<\\/"),
        }}
      />
      <ViewTracker />
      {/* Navbar fixa */}
      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4 overflow-x-auto">
          <span className="font-extrabold text-white text-lg shrink-0">
            Click<span className="text-accent">baixo</span>
          </span>
          <div className="site-nav-scroll flex items-center gap-2 overflow-x-auto">
            {destaques.length > 0 && (
              <a
                href="#promocoes"
                className="nav-pill nav-pill-colored cat-promocoes text-xs sm:text-sm font-semibold rounded-full pl-2.5 pr-3.5 py-1.5 flex items-center gap-1.5"
              >
                <FlameIcon className="w-3.5 h-3.5" />
                Promoções
              </a>
            )}
            {byCategory.map((group) => {
              const Icon = group.Icon;
              return (
                <a
                  key={group.key}
                  href={`#${group.key}`}
                  className={`nav-pill nav-pill-colored ${group.colorClass} text-xs sm:text-sm font-semibold rounded-full pl-2.5 pr-3.5 py-1.5 flex items-center gap-1.5`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {group.label}
                </a>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Selinho VIP — fixo no cantinho, fora do fluxo da navbar pra não
          competir espaço com os pills de categoria que já rolam na tela. */}
      {isVip ? (
        <Link
          href="/vip/area"
          className="prime-banner-badge fixed top-3 right-3 z-50 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-1 flex items-center gap-1 shadow-lg"
        >
          <FlameIcon className="w-2.5 h-2.5" />
          VIP
        </Link>
      ) : (
        <Link
          href="/vip"
          className="prime-banner-badge fixed top-3 right-3 z-50 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-1 flex items-center gap-1 shadow-lg"
        >
          <FlameIcon className="w-2.5 h-2.5" />
          Seja VIP
        </Link>
      )}

      {/* Hero */}
      <header className="hero-wrap px-6 py-14 sm:py-20 text-center flex flex-col items-center gap-4">
        <span className="hero-blob w-72 h-72 -top-10 -left-10" style={{ background: "var(--theme-primary)" }} />
        <span className="hero-blob w-80 h-80 -bottom-16 -right-10" style={{ background: "var(--theme-accent)" }} />
        <span className="hero-blob w-64 h-64 top-1/3 left-1/2 -translate-x-1/2" style={{ background: "#3b82f6", opacity: 0.18 }} />

        <span className="hero-badge relative text-xs sm:text-sm font-bold rounded-full px-4 py-1.5 tracking-wide inline-flex items-center gap-1.5">
          <FlameIcon className="w-3.5 h-3.5 shrink-0" />
          {theme.banner}
        </span>

        <h1 className="relative text-4xl sm:text-6xl font-black tracking-tight">
          <span className="text-white">Click</span>
          <span className="brand-gradient">baixo</span>
        </h1>

        <p className="relative text-white/70 max-w-xl text-sm sm:text-base font-medium">
          As melhores ofertas da Amazon em TVs, celulares, eletrodomésticos e muito mais — curadoria
          manual, preços reais, direto pra você economizar.
        </p>

        <div className="relative flex flex-wrap items-center justify-center gap-2 mt-2">
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <CheckBadgeIcon className="w-3.5 h-3.5 text-accent" />
            Vendido e entregue pela Amazon
          </span>
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <LockIcon className="w-3.5 h-3.5 text-accent" />
            Compra 100% segura
          </span>
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <BoltIcon className="w-3.5 h-3.5 text-accent" />
            {offers.length} ofertas ativas agora
          </span>
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <ClockIcon className="w-3.5 h-3.5 text-accent" />
            Curadoria manual, sem robô
          </span>
        </div>

        <a
          href={`https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
            "Quero receber as melhores ofertas do Clickbaixo no WhatsApp!"
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-cta relative mt-1 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-white"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          Receba as ofertas no seu WhatsApp
        </a>
      </header>

      {!isVip && (
        <>
          <div className="hidden sm:block">
            <AdSlotAdsterra
              width={ADSTERRA.topDesktop.width}
              height={ADSTERRA.topDesktop.height}
              adKey={ADSTERRA.topDesktop.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
            />
          </div>
          <div className="sm:hidden">
            <AdSlotAdsterra
              width={ADSTERRA.topMobile.width}
              height={ADSTERRA.topMobile.height}
              adKey={ADSTERRA.topMobile.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
            />
          </div>
        </>
      )}

      <main id="conteudo-principal" className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full">
        {offers.length > 0 && <SearchFilter />}
        {offers.length === 0 ? (
          <p className="text-[#16181b]/60 text-center py-20">
            Nenhuma oferta no ar ainda — volte em breve.
          </p>
        ) : (
          <>
            <Section
              id="promocoes"
              Icon={FlameIcon}
              title="Promoções Imperdíveis"
              offers={destaques}
              colorClass="cat-promocoes"
              prioritizeFirst
              clickCounts={clickCounts}
            />
            <PrimeBanner />
            {byCategory.map((group, index) => (
              <Fragment key={group.key}>
                <Section
                  id={group.key}
                  Icon={group.Icon}
                  title={group.label}
                  offers={group.items}
                  colorClass={group.colorClass}
                  clickCounts={clickCounts}
                  description={group.description}
                />
                {group.items.length > 0 && (
                  <div className="-mt-6 mb-10 flex justify-end">
                    <Link
                      href={`/categoria/${group.key}`}
                      className="text-xs sm:text-sm font-semibold text-[var(--theme-primary)] hover:underline"
                    >
                      Ver todas as ofertas de {group.label} →
                    </Link>
                  </div>
                )}
                {!isVip && index === 1 && (
                  <AdSlotAdsterra
                    width={ADSTERRA.midFeed.width}
                    height={ADSTERRA.midFeed.height}
                    adKey={ADSTERRA.midFeed.key}
                    scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.midFeed.key}`}
                  />
                )}
              </Fragment>
            ))}
            {!isVip && (
              <>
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
              </>
            )}
          </>
        )}
      </main>

      <section
        id="duvidas"
        aria-labelledby="duvidas-titulo"
        className="px-4 sm:px-8 pb-16 max-w-3xl mx-auto w-full scroll-mt-24"
      >
        <h2
          id="duvidas-titulo"
          className="text-xl sm:text-2xl font-extrabold text-[#16181b] tracking-tight mb-5 text-center"
        >
          Perguntas Frequentes
        </h2>
        <div className="flex flex-col gap-3">
          {FAQ_ITEMS.map((item, index) => (
            <details key={index} className="faq-item rounded-xl px-4 py-3.5 sm:px-5">
              <summary className="flex items-center justify-between gap-3 cursor-pointer text-sm sm:text-base font-semibold text-[#16181b]">
                {item.question}
                <ChevronDownIcon className="faq-chevron w-4 h-4 text-[#16181b]/55 shrink-0 transition-transform" />
              </summary>
              <p className="text-[#16181b]/75 text-xs sm:text-sm leading-relaxed mt-2.5">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <SubscribeSection />

      <SiteFooter categories={byCategory.map((g) => g.key)} />
    </div>
  );
}
