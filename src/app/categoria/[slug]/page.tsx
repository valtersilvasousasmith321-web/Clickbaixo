import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveOffers, type Offer } from "@/lib/offers";
import { getApprovedProductsAsOffers } from "@/lib/marketplace";
import { getClickCounts } from "@/lib/stats";
import {
  CATEGORY_LABELS,
  CATEGORY_CLASS,
  CATEGORY_ORDER,
  CATEGORY_DESCRIPTIONS,
  type CategoryKey,
} from "@/lib/categories";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { Section, discountPercent, orderWithNewArrivals } from "@/components/OfferSection";
import SiteFooter from "@/components/SiteFooter";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import ViewTracker from "@/components/ViewTracker";
import { ArrowRightIcon, BrandMarkIcon } from "@/components/icons";
import { buildItemListJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

// Mesmos blocos de anúncio da Adsterra usados na home — mais uma página
// indexável pelo Google significa mais impressões de anúncio ao longo do
// tempo, então vale repetir o mesmo padrão de posicionamento aqui.
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

function isCategoryKey(value: string): value is CategoryKey {
  return (CATEGORY_ORDER as string[]).includes(value);
}

// Reserva as 2 primeiras posições "de destaque" (dentro de uma janela de 10,
// perto do topo) pros itens mais recentes que ainda não entrariam aí só pelo
// desconto — senão um produto recém-cadastrado sem desconto forte fica
// perdido lá no fim da lista da categoria. O resto continua ordenado só por
// desconto, igual já era (sem balancear por loja, que é só usado na home).
const CATEGORY_NEW_ARRIVAL_WINDOW = 10;
const CATEGORY_NEW_ARRIVAL_SLOTS = 2;

function sortByDiscount(items: Offer[]) {
  return [...items].sort((a, b) => discountPercent(b) - discountPercent(a));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isCategoryKey(slug)) return {};

  const label = CATEGORY_LABELS[slug];
  const description = CATEGORY_DESCRIPTIONS[slug];
  const title = `${label} em oferta — Clickbaixo`;
  const url = `${SITE_URL}/categoria/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Clickbaixo", locale: "pt_BR", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CategoriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isCategoryKey(slug)) notFound();

  const [baseOffers, marketplaceOffers, clickCounts] = await Promise.all([
    getActiveOffers(),
    getApprovedProductsAsOffers(),
    getClickCounts(),
  ]);
  const offers = [...baseOffers, ...marketplaceOffers];

  const items = orderWithNewArrivals(
    offers.filter((o) => o.category === slug),
    CATEGORY_NEW_ARRIVAL_WINDOW,
    CATEGORY_NEW_ARRIVAL_SLOTS,
    sortByDiscount
  );

  if (items.length === 0) notFound();

  const Icon = CATEGORY_ICONS[slug];
  const label = CATEGORY_LABELS[slug];

  const itemListJsonLd = buildItemListJsonLd(items);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: label, url: `${SITE_URL}/categoria/${slug}` },
  ]);

  return (
    <div className="flex-1 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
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
            className="ml-auto text-white/60 hover:text-white text-xs sm:text-sm font-medium flex items-center gap-1"
          >
            Ver todas as categorias
          </Link>
        </div>
      </nav>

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

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-6">
        <p className="text-[#16181b]/50 text-xs sm:text-sm mb-4">
          <Link href="/" className="hover:underline">
            Clickbaixo
          </Link>
          {" / "}
          {label}
        </p>

        <Section
          id={slug}
          Icon={Icon}
          title={`${label} em oferta`}
          offers={items}
          colorClass={CATEGORY_CLASS[slug]}
          clickCounts={clickCounts}
          description={CATEGORY_DESCRIPTIONS[slug]}
          prioritizeFirst
        />

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] hover:underline"
        >
          Ver as outras categorias <ArrowRightIcon className="w-4 h-4" />
        </Link>

        <div className="hidden sm:block mt-10">
          <AdSlotAdsterra
            width={ADSTERRA.bottomDesktop.width}
            height={ADSTERRA.bottomDesktop.height}
            adKey={ADSTERRA.bottomDesktop.key}
            scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
          />
        </div>
        <div className="sm:hidden mt-10">
          <AdSlotAdsterra
            width={ADSTERRA.bottomMobile.width}
            height={ADSTERRA.bottomMobile.height}
            adKey={ADSTERRA.bottomMobile.key}
            scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
