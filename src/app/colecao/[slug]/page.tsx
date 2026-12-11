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
// espaços da vitrine principal (AdGridSquares, na home), o teste fica
// isolado só aqui: tira a Adsterra dessa página inteira e usa só
// Advertica, com tags geradas na hora pelo usuário, dedicadas a essa
// página (diferentes das 2 que já rodam na home):
// - cabeçalho/topo: banner 728x90 (desktop) — "ea1159d36dd"
// - vitrine/rodapé: quadrado 300x250 — "xc15238caba"
// Ainda falta o usuário gerar a versão mobile do banner do topo
// (320x50), então por enquanto esse espaço de cima só aparece no
// desktop; no mobile a página fica só com o quadrado de baixo.
const ADVERTICA_TEST_TOP_DESKTOP = {
  adClass: "ea1159d36dd",
  domain: "//data527.click",
  affQuery: "/ffd3bf2312217ed2751b/a1159d36dd/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
  width: 728,
  height: 90,
} as const;
const ADVERTICA_TEST_BOTTOM_SQUARE = {
  adClass: "xc15238caba",
  domain: "//data527.click",
  affQuery: "/006ec010c629a6cd4b94/c15238caba/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
  width: 300,
  height: 250,
} as const;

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

      {/* Topo: banner 728x90 só no desktop até termos a versão 320x50 mobile */}
      <div className="hidden sm:flex justify-center py-3">
        <AdSlot
          width={ADVERTICA_TEST_TOP_DESKTOP.width}
          height={ADVERTICA_TEST_TOP_DESKTOP.height}
          adClass={ADVERTICA_TEST_TOP_DESKTOP.adClass}
          domain={ADVERTICA_TEST_TOP_DESKTOP.domain}
          affQuery={ADVERTICA_TEST_TOP_DESKTOP.affQuery}
          scriptSrc={ADVERTICA_TEST_TOP_DESKTOP.scriptSrc}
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
            width={ADVERTICA_TEST_BOTTOM_SQUARE.width}
            height={ADVERTICA_TEST_BOTTOM_SQUARE.height}
            adClass={ADVERTICA_TEST_BOTTOM_SQUARE.adClass}
            domain={ADVERTICA_TEST_BOTTOM_SQUARE.domain}
            affQuery={ADVERTICA_TEST_BOTTOM_SQUARE.affQuery}
            scriptSrc={ADVERTICA_TEST_BOTTOM_SQUARE.scriptSrc}
          />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

