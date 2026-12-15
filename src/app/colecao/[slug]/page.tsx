import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveOffers } from "@/lib/offers";
import { getClickCounts } from "@/lib/stats";
import { getCollectionInfo } from "@/lib/collections";
import { Section, discountPercent } from "@/components/OfferSection";
import SiteFooter from "@/components/SiteFooter";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import AdGridSquares from "@/components/AdGridSquares";
import ViewTracker from "@/components/ViewTracker";
import { FlameIcon, ArrowRightIcon, BrandMarkIcon } from "@/components/icons";
import { buildItemListJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

// Essa página (ex.: /colecao/natal) tinha ficado só com Advertica desde
// 2026-12-11, como teste a pedido do suporte da Advertica pra ver se ela
// passava a preencher sem "concorrência" de outra rede. A pedido do
// usuário (2026-12-15): voltar pra Adsterra aqui — a Advertica só
// aparece no desktop e não estava dando lucro nenhum. Usa os mesmos
// blocos Adsterra do topo da home (banner 728x90 no desktop, 320x50 no
// mobile) e a mesma vitrine de 4 quadrados da home (AdGridSquares).
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA_TOP_DESKTOP = { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 } as const;
const ADSTERRA_TOP_MOBILE = { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 } as const;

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

      {/* Topo: banner 728x90 no desktop, 320x50 no mobile — mesmos blocos Adsterra do topo da home */}
      <div className="hidden sm:flex justify-center py-3">
        <AdSlotAdsterra
          width={ADSTERRA_TOP_DESKTOP.width}
          height={ADSTERRA_TOP_DESKTOP.height}
          adKey={ADSTERRA_TOP_DESKTOP.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA_TOP_DESKTOP.key}`}
        />
      </div>
      <div className="sm:hidden px-4 py-3">
        <AdSlotAdsterra
          width={ADSTERRA_TOP_MOBILE.width}
          height={ADSTERRA_TOP_MOBILE.height}
          adKey={ADSTERRA_TOP_MOBILE.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA_TOP_MOBILE.key}`}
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

      </main>

      <AdGridSquares />
      <SiteFooter />
    </div>
  );
}

