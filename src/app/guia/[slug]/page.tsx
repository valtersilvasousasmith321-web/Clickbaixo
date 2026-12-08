import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveOffers } from "@/lib/offers";
import { getApprovedProductsAsOffers } from "@/lib/marketplace";
import { getClickCounts } from "@/lib/stats";
import { getGuideInfo, getGuideOffers, GUIDES } from "@/lib/guides";
import { Section, discountPercent } from "@/components/OfferSection";
import SiteFooter from "@/components/SiteFooter";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import ViewTracker from "@/components/ViewTracker";
import { ArrowRightIcon, BrandMarkIcon } from "@/components/icons";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { buildItemListJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideInfo(slug);
  if (!guide) return {};

  const url = `${SITE_URL}/guia/${slug}`;
  return {
    title: `${guide.title} — Clickbaixo`,
    description: guide.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: guide.title,
      description: guide.metaDescription,
      url,
      siteName: "Clickbaixo",
      locale: "pt_BR",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.metaDescription },
  };
}

export default async function GuiaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideInfo(slug);
  if (!guide) notFound();

  const [baseOffers, marketplaceOffers, clickCounts] = await Promise.all([
    getActiveOffers(),
    getApprovedProductsAsOffers(),
    getClickCounts(),
  ]);
  const allOffers = [...baseOffers, ...marketplaceOffers];
  const items = getGuideOffers(guide, allOffers).sort(
    (a, b) => discountPercent(b) - discountPercent(a)
  );

  if (items.length === 0) notFound();

  const Icon = CATEGORY_ICONS[guide.category];

  const itemListJsonLd = buildItemListJsonLd(items);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: guide.title, url: `${SITE_URL}/guia/${slug}` },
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
            className="ml-auto text-white/60 hover:text-white text-xs sm:text-sm font-medium"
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
          <Link href="/guia" className="hover:underline">
            Guias de Compra
          </Link>
          {" / "}
          {guide.title}
        </p>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight mb-3">
          {guide.title}
        </h1>
        <p className="text-[#16181b]/70 text-sm sm:text-base leading-relaxed max-w-2xl mb-8">
          {guide.intro}
        </p>

        <Section
          id={slug}
          Icon={Icon}
          title={`${items.length} ${items.length === 1 ? "opção selecionada" : "opções selecionadas"}`}
          offers={items}
          colorClass="cat-promocoes"
          clickCounts={clickCounts}
          prioritizeFirst
        />

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-primary)] hover:underline"
        >
          Ver todas as ofertas <ArrowRightIcon className="w-4 h-4" />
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
