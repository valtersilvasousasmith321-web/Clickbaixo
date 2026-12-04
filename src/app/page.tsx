import { getActiveTheme } from "@/lib/themes";
import { getOffers, Offer } from "@/lib/offers";
import { SITE_INFO } from "@/lib/site-info";
import OfferCard from "@/components/OfferCard";
import AdSlot from "@/components/AdSlot";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import Link from "next/link";
import {
  FlameIcon,
  TvIcon,
  SmartphoneIcon,
  NotebookIcon,
  ApplianceIcon,
  BedIcon,
  BagIcon,
  CheckBadgeIcon,
  LockIcon,
  BoltIcon,
} from "@/components/icons";
import { Fragment, type ComponentType } from "react";
import ViewTracker from "@/components/ViewTracker";
import SearchFilter from "@/components/SearchFilter";

export const dynamic = "force-dynamic";

// Blocos de anúncio da Adsterra (rede adicional, rodando em paralelo com a
// Advertica). Gerados no painel da Adsterra para clickbaixo.com.br, formato
// "Banner", sem anúncios de conteúdo adulto.
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  midFeed: { key: "11cc98364254e7ad3808c8caa67068ad", width: 300, height: 250 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

type CategoryKey = Offer["category"];

const CATEGORY_LABELS: Record<CategoryKey, string> = {
  tv: "TVs",
  celular: "Celulares",
  notebook: "Notebooks",
  eletrodomestico: "Eletrodomésticos",
  casa: "Casa, Cama e Banho",
  outro: "Outros Achados",
};

const CATEGORY_ICONS: Record<CategoryKey, ComponentType<{ className?: string }>> = {
  tv: TvIcon,
  celular: SmartphoneIcon,
  notebook: NotebookIcon,
  eletrodomestico: ApplianceIcon,
  casa: BedIcon,
  outro: BagIcon,
};

const CATEGORY_CLASS: Record<CategoryKey, string> = {
  tv: "cat-tv",
  celular: "cat-celular",
  notebook: "cat-notebook",
  eletrodomestico: "cat-eletrodomestico",
  casa: "cat-casa",
  outro: "cat-outro",
};

const CATEGORY_ORDER: CategoryKey[] = [
  "tv",
  "celular",
  "notebook",
  "eletrodomestico",
  "casa",
  "outro",
];

function discountPercent(offer: Offer): number {
  if (!offer.priceOld || offer.priceOld <= offer.priceNew) return 0;
  return Math.round((1 - offer.priceNew / offer.priceOld) * 100);
}

function SectionHeading({
  Icon,
  title,
  count,
  id,
  colorClass,
}: {
  Icon: ComponentType<{ className?: string }>;
  title: string;
  count: number;
  id: string;
  colorClass: string;
}) {
  return (
    <div id={id} className={`${colorClass} flex items-end justify-between mb-5 scroll-mt-24`}>
      <div className="flex items-center gap-3">
        <span className="section-icon-colored w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white">
          <Icon className="w-5 h-5" />
        </span>
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {title}
          </h2>
          <span className="section-underline-colored block h-[3px] w-14 rounded-full mt-1" />
        </div>
      </div>
      <span className="text-white/40 text-xs sm:text-sm font-medium">
        {count} {count === 1 ? "oferta" : "ofertas"}
      </span>
    </div>
  );
}

function Section({
  id,
  Icon,
  title,
  offers,
  colorClass,
  prioritizeFirst = false,
}: {
  id: string;
  Icon: ComponentType<{ className?: string }>;
  title: string;
  offers: Offer[];
  colorClass: string;
  prioritizeFirst?: boolean;
}) {
  if (offers.length === 0) return null;
  return (
    <section data-section className={`${colorClass} section-panel mb-10`}>
      <SectionHeading id={id} Icon={Icon} title={title} count={offers.length} colorClass="" />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {offers.map((offer, index) => (
          <OfferCard key={offer.id} offer={offer} priority={prioritizeFirst && index < 4} />
        ))}
      </div>
    </section>
  );
}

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

export default async function Home() {
  const theme = getActiveTheme();
  const offers = await getOffers();

  const destaques = [...offers]
    .filter((o) => discountPercent(o) > 0)
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 8);

  const byCategory = CATEGORY_ORDER.map((key) => ({
    key,
    label: CATEGORY_LABELS[key],
    Icon: CATEGORY_ICONS[key],
    colorClass: CATEGORY_CLASS[key],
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
        </div>
      </header>

      <div className="hidden sm:block">
        <AdSlot
          width={728}
          height={90}
          adClass="yefb7afed5c"
          domain="//data527.click"
          affQuery="814d98b0c323f8957b91/efb7afed5c/?placementName=clickbaixo"
          scriptSrc="//data527.click/js/responsive.js"
        />
        <AdSlotAdsterra
          width={ADSTERRA.topDesktop.width}
          height={ADSTERRA.topDesktop.height}
          adKey={ADSTERRA.topDesktop.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
        />
      </div>
      <div className="sm:hidden">
        <AdSlot
          width={320}
          height={50}
          adClass="o259781eb8d"
          domain="//data527.click"
          affQuery="/73fa1944f787693ea642/259781eb8d/?placementName=clickbaixo"
          scriptSrc="//data527.click/js/responsive.js"
        />
        <AdSlotAdsterra
          width={ADSTERRA.topMobile.width}
          height={ADSTERRA.topMobile.height}
          adKey={ADSTERRA.topMobile.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
        />
      </div>

      <main id="conteudo-principal" className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full">
        {offers.length > 0 && <SearchFilter />}
        {offers.length === 0 ? (
          <p className="text-white/50 text-center py-20">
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
            />
            {byCategory.map((group, index) => (
              <Fragment key={group.key}>
                <Section
                  id={group.key}
                  Icon={group.Icon}
                  title={group.label}
                  offers={group.items}
                  colorClass={group.colorClass}
                />
                {index === 1 && (
                  <>
                    <AdSlot
                      width={300}
                      height={250}
                      adClass="g7b4452281c"
                      domain="//data527.click"
                      affQuery="/2d7ad2d5af92a38fd92e/7b4452281c/?placementName=clickbaixo"
                      scriptSrc="//data527.click/js/responsive.js"
                    />
                    <AdSlotAdsterra
                      width={ADSTERRA.midFeed.width}
                      height={ADSTERRA.midFeed.height}
                      adKey={ADSTERRA.midFeed.key}
                      scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.midFeed.key}`}
                    />
                  </>
                )}
              </Fragment>
            ))}
            <div className="hidden sm:block">
              <AdSlot
                width={728}
                height={90}
                adClass="yefb7afed5c"
                domain="//data527.click"
                affQuery="814d98b0c323f8957b91/efb7afed5c/?placementName=clickbaixo"
                scriptSrc="//data527.click/js/responsive.js"
              />
              <AdSlotAdsterra
                width={ADSTERRA.bottomDesktop.width}
                height={ADSTERRA.bottomDesktop.height}
                adKey={ADSTERRA.bottomDesktop.key}
                scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
              />
            </div>
            <div className="sm:hidden">
              <AdSlot
                width={320}
                height={50}
                adClass="o259781eb8d"
                domain="//data527.click"
                affQuery="/73fa1944f787693ea642/259781eb8d/?placementName=clickbaixo"
                scriptSrc="//data527.click/js/responsive.js"
              />
              <AdSlotAdsterra
                width={ADSTERRA.bottomMobile.width}
                height={ADSTERRA.bottomMobile.height}
                adKey={ADSTERRA.bottomMobile.key}
                scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
              />
            </div>
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
          <div className="col-span-2 sm:col-span-1">
            <span className="font-extrabold text-white text-lg">
              Click<span className="text-accent">baixo</span>
            </span>
            <p className="text-white/40 mt-2 text-xs leading-relaxed">
              Curadoria diária das melhores ofertas de eletrônicos e casa na Amazon Brasil.
            </p>
            <div className="flex items-center gap-1.5 mt-3 text-white/40 text-[11px]">
              <LockIcon className="w-3.5 h-3.5 text-accent shrink-0" />
              Conexão segura (HTTPS)
            </div>
          </div>

          <div>
            <h4 className="text-white/80 font-semibold mb-2 text-xs uppercase tracking-wide">
              Categorias
            </h4>
            <ul className="space-y-1.5 text-white/45">
              {byCategory.map((group) => (
                <li key={group.key}>
                  <a href={`#${group.key}`} className="hover:text-white/80 transition-colors">
                    {group.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white/80 font-semibold mb-2 text-xs uppercase tracking-wide">
              Institucional
            </h4>
            <ul className="space-y-1.5 text-white/45">
              <li>
                <Link href="/politica-de-privacidade" className="hover:text-white/80 transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos-de-uso" className="hover:text-white/80 transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/acessibilidade" className="hover:text-white/80 transition-colors">
                  Acessibilidade
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  className="hover:text-white/80 transition-colors"
                >
                  Fale conosco
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h4 className="text-white/80 font-semibold mb-2 text-xs uppercase tracking-wide">
              Aviso de Afiliado
            </h4>
            <p className="text-white/40 text-xs leading-relaxed">
              O {SITE_INFO.siteName} participa do Programa de Associados da Amazon e recebe uma
              comissão por compras qualificadas feitas através dos links deste site, sem custo
              adicional para você. Preços e disponibilidade podem mudar a qualquer momento no
              site da Amazon.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-white/35">
            <p>
              {SITE_INFO.legalName} ({SITE_INFO.tradeName}) — CNPJ {SITE_INFO.cnpj}
            </p>
            <p>
              © {new Date().getFullYear()} {SITE_INFO.siteName}. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
