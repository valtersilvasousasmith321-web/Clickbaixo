import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveOffers } from "@/lib/offers";
import { getClickCounts } from "@/lib/stats";
import { getCollectionInfo } from "@/lib/collections";
import { Section, discountPercent } from "@/components/OfferSection";
import SiteFooter from "@/components/SiteFooter";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import SocialBarAd from "@/components/SocialBarAd";
import ViewTracker from "@/components/ViewTracker";
import { FlameIcon, ArrowRightIcon, BrandMarkIcon } from "@/components/icons";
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

// Teste do formato Social Bar (notificações/widgets flutuantes, às vezes
// com vídeo) — a pedido do usuário, só nessa coleção específica ("Ofertas
// de Natal"), pra não arriscar a aparência do resto do site enquanto ele
// avalia se vale a pena manter.
const SOCIAL_BAR_SCRIPT_SRC = "https://bauval.org/14/45b4842cd0eae67ebc0e6df9aba2b8a9";
const SOCIAL_BAR_COLLECTION_SLUG = "natal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const info = getCollectionInfo(slug);
  if (!info) return {};

  const title = `${info.label} — Clickbaixo`;
  const url = `${SITE_URL}/colecao/${slug}`;

  return {
    title,
    description: info.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: info.description,
      url,
      siteName: "Clickbaixo",
      locale: "pt_BR",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description: info.description },
  };
}

export default async function ColecaoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const info = getCollectionInfo(slug);
  if (!info) notFound();

  const [offers, clickCounts] = await Promise.all([getActiveOffers(), getClickCounts()]);

  const items = offers
    .filter((o) => o.tags?.includes(slug))
    .sort((a, b) => discountPercent(b) - discountPercent(a));

  if (items.length === 0) notFound();

  const itemListJsonLd = buildItemListJsonLd(items);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: info.label, url: `${SITE_URL}/colecao/${slug}` },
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
      {slug === SOCIAL_BAR_COLLECTION_SLUG && (
        <SocialBarAd scriptSrc={SOCIAL_BAR_SCRIPT_SRC} />
      )}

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
          {info.label}
        </p>

        <Section
          id={slug}
          Icon={FlameIcon}
          title={info.label}
          offers={items}
          colorClass="cat-promocoes"
          clickCounts={clickCounts}
          description={info.description}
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

