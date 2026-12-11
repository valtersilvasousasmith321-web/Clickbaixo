import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveOffers } from "@/lib/offers";
import { getClickCounts } from "@/lib/stats";
import { getCollectionInfo } from "@/lib/collections";
import { Section, discountPercent } from "@/components/OfferSection";
import SiteFooter from "@/components/SiteFooter";
import AdSlot from "@/components/AdSlot";
import {
  AdSquareCard,
  SQUARE_SIZE,
  WHATSAPP_GROUP_URL,
  type AdSquareSlot,
} from "@/components/AdGridSquares";
import { WhatsAppIcon } from "@/components/icons";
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
// Advertica.
// - cabeçalho/topo: banner 728x90 (desktop) — "ea1159d36dd" — e no
//   mobile a tag "Responsivo Horizontal" — "1f2116ffb39" (width/height 0,
//   ela mesma ajusta o tamanho). Ambas geradas pelo usuário na hora,
//   dedicadas a essa página.
// - vitrine/rodapé: igual à vitrine de 4 quadrados da home
//   (AdGridSquares), só que sem o quadrado da Adsterra — no lugar dele
//   entra o 3º código da Advertica ("xc15238caba") que o usuário gerou
//   agora pra essa página. Fica: Advertica / Advertica (novo) / banner
//   próprio do grupo de WhatsApp / Advertica — os mesmos 2 já usados na
//   home (v2e00ffcf92 e bc3ce661bec) mais esse novo.
const ADVERTICA_TEST_TOP_DESKTOP = {
  adClass: "ea1159d36dd",
  domain: "//data527.click",
  affQuery: "/ffd3bf2312217ed2751b/a1159d36dd/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
  width: 728,
  height: 90,
} as const;
// Versão mobile do banner do topo: tag "Responsivo Horizontal" da
// Advertica — ela mesma ajusta o tamanho (por isso width/height 0).
const ADVERTICA_TEST_TOP_MOBILE = {
  adClass: "1f2116ffb39",
  domain: "//data527.click",
  affQuery: "/6c56a94576d5ec14a938/f2116ffb39/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
  width: 0,
  height: 0,
} as const;

const ADVERTICA_SQUARE_1 = {
  adClass: "v2e00ffcf92",
  domain: "//data527.click",
  affQuery: "/b5a9907e48b3917d265c/2e00ffcf92/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;
const ADVERTICA_SQUARE_NEW = {
  adClass: "xc15238caba",
  domain: "//data527.click",
  affQuery: "/006ec010c629a6cd4b94/c15238caba/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;
const ADVERTICA_SQUARE_2 = {
  adClass: "bc3ce661bec",
  domain: "//data527.click",
  affQuery: "/006ec010c629a6cd4b94/c3ce661bec/?placementName=default",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;

const AD_SQUARE_SLOTS: AdSquareSlot[] = [
  {
    label: "Publicidade",
    content: (
      <AdSlot
        width={SQUARE_SIZE.width}
        height={SQUARE_SIZE.height}
        adClass={ADVERTICA_SQUARE_1.adClass}
        domain={ADVERTICA_SQUARE_1.domain}
        affQuery={ADVERTICA_SQUARE_1.affQuery}
        scriptSrc={ADVERTICA_SQUARE_1.scriptSrc}
      />
    ),
  },
  {
    label: "Publicidade",
    content: (
      <AdSlot
        width={SQUARE_SIZE.width}
        height={SQUARE_SIZE.height}
        adClass={ADVERTICA_SQUARE_NEW.adClass}
        domain={ADVERTICA_SQUARE_NEW.domain}
        affQuery={ADVERTICA_SQUARE_NEW.affQuery}
        scriptSrc={ADVERTICA_SQUARE_NEW.scriptSrc}
      />
    ),
  },
  {
    label: "Comunidade Clickbaixo",
    content: (
      <a
        href={WHATSAPP_GROUP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-group-banner relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-5 text-center"
        style={{ width: SQUARE_SIZE.width, height: SQUARE_SIZE.height, maxWidth: "100%" }}
      >
        <span className="whatsapp-group-banner-dots" aria-hidden="true" />
        <span className="whatsapp-group-banner-glow" aria-hidden="true" />
        <span className="whatsapp-group-banner-sheen" aria-hidden="true" />

        <span className="whatsapp-group-badge relative inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide">
          🔥 100% grátis
        </span>

        <span className="whatsapp-group-icon-wrap relative mt-1 flex items-center justify-center w-16 h-16 rounded-full shrink-0">
          <span className="whatsapp-group-icon-ring" aria-hidden="true" />
          <span className="whatsapp-group-icon relative flex items-center justify-center w-14 h-14 rounded-full">
            <WhatsAppIcon className="w-8 h-8 text-white" />
          </span>
        </span>

        <span className="relative flex flex-col gap-1">
          <span className="text-white font-extrabold text-lg leading-tight drop-shadow-sm">
            Entre no grupo <span className="whatsapp-group-highlight">VIP</span>
          </span>
          <span className="text-white/90 text-xs leading-snug px-1 font-medium">
            Promoções relâmpago e cupons exclusivos direto no seu WhatsApp
          </span>
        </span>

        <span className="whatsapp-group-cta relative mt-1.5 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold">
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          Entrar agora
          <span aria-hidden="true">→</span>
        </span>
      </a>
    ),
  },
  {
    label: "Publicidade",
    content: (
      <AdSlot
        width={SQUARE_SIZE.width}
        height={SQUARE_SIZE.height}
        adClass={ADVERTICA_SQUARE_2.adClass}
        domain={ADVERTICA_SQUARE_2.domain}
        affQuery={ADVERTICA_SQUARE_2.affQuery}
        scriptSrc={ADVERTICA_SQUARE_2.scriptSrc}
      />
    ),
  },
];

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

      {/* Topo: banner 728x90 no desktop, responsivo horizontal no mobile */}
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
      <div className="sm:hidden px-4 py-3">
        <AdSlot
          width={ADVERTICA_TEST_TOP_MOBILE.width}
          height={ADVERTICA_TEST_TOP_MOBILE.height}
          adClass={ADVERTICA_TEST_TOP_MOBILE.adClass}
          domain={ADVERTICA_TEST_TOP_MOBILE.domain}
          affQuery={ADVERTICA_TEST_TOP_MOBILE.affQuery}
          scriptSrc={ADVERTICA_TEST_TOP_MOBILE.scriptSrc}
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

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {AD_SQUARE_SLOTS.map((slot, i) => (
            <AdSquareCard key={i} {...slot} />
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

