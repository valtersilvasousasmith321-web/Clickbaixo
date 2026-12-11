import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveOffers } from "@/lib/offers";
import { getClickCounts } from "@/lib/stats";
import { getCollectionInfo } from "@/lib/collections";
import { Section, discountPercent } from "@/components/OfferSection";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";
import ViewTracker from "@/components/ViewTracker";
import { FlameIcon, ArrowRightIcon, BrandMarkIcon } from "@/components/icons";
import { buildItemListJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

// TESTE A PEDIDO DO USUÁRIO (2026-12-11), isolado só nessa página de
// coleção (ex.: /colecao/natal): o suporte da Advertica (Andreas, conta
// "MetaDoc express" [605215]) pediu pra desativar temporariamente outros
// scripts de anúncio pra ver se a Advertica passa a preencher sem
// "concorrência" de outra rede na mesma página. Em vez de mexer nos 4
// espaços da vitrine principal (AdGridSquares, na home), o usuário pediu
// pra testar só aqui: tira a Adsterra dessa página inteira e usa só os 2
// blocos da Advertica (os mesmos "v2e00ffcf92" e "bc3ce661bec" já usados
// na home) no lugar. Os blocos da Advertica foram gerados como banner
// 300x250 — por isso os 2 espaços aqui usam esse tamanho, em vez do
// 728x90/320x50 que a Adsterra usava (um anúncio 300x250 não rende certo
// forçado num espaço de leaderboard).
const ADVERTICA_TEST_SQUARE = {
  adClass: "v2e00ffcf92",
  domain: "//data527.click",
  affQuery: "/b5a9907e48b3917d265c/2e00ffcf92/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;
const ADVERTICA_TEST_SQUARE_2 = {
  adClass: "bc3ce661bec",
  domain: "//data527.click",
  affQuery: "/006ec010c629a6cd4b94/c3ce661bec/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;
const ADVERTICA_TEST_SIZE = { width: 300, height: 250 } as const;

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

      <div className="flex justify-center py-3">
        <AdSlot
          width={ADVERTICA_TEST_SIZE.width}
          height={ADVERTICA_TEST_SIZE.height}
          adClass={ADVERTICA_TEST_SQUARE.adClass}
          domain={ADVERTICA_TEST_SQUARE.domain}
          affQuery={ADVERTICA_TEST_SQUARE.affQuery}
          scriptSrc={ADVERTICA_TEST_SQUARE.scriptSrc}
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

        <div className="flex justify-center mt-10">
          <AdSlot
            width={ADVERTICA_TEST_SIZE.width}
            height={ADVERTICA_TEST_SIZE.height}
            adClass={ADVERTICA_TEST_SQUARE_2.adClass}
            domain={ADVERTICA_TEST_SQUARE_2.domain}
            affQuery={ADVERTICA_TEST_SQUARE_2.affQuery}
            scriptSrc={ADVERTICA_TEST_SQUARE_2.scriptSrc}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

