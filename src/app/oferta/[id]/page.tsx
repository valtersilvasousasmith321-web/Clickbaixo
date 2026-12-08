import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getOffers } from "@/lib/offers";
import { isOfferExpired } from "@/lib/offer-expiry";
import { ArrowRightIcon, FlameIcon, BrandMarkIcon } from "@/components/icons";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import PartnerClickTracker from "@/components/PartnerClickTracker";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import { buildProductJsonLd, buildBreadcrumbJsonLd, ogImageUrl } from "@/lib/seo";
import { getPartnerName, getPartnerNameWithPreposition } from "@/lib/partner-name";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

// Mesmos blocos de anúncio da Adsterra usados na home/categoria/coleção —
// essa página é a mais compartilhada de todas (é ela que vai no link que a
// pessoa manda no WhatsApp pra oferta específica), então sem anúncio aqui
// é tráfego sobrando sem monetizar.
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Página individual de cada oferta — existe principalmente pra resolver o
// compartilhamento: a home é uma SÓ página com âncoras (#oferta-123), e
// WhatsApp/Telegram/etc ignoram a âncora e leem sempre o og:image padrão do
// site (a logo). Aqui cada oferta tem sua própria URL com og:image = a foto
// do produto, então quando alguém compartilha, quem recebe já vê a foto.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const offers = await getOffers();
  const offer = offers.find((o) => o.id === id);
  if (!offer) return {};

  // Título completo do produto pra og:image/WhatsApp (compartilhamento não
  // corta e quanto mais descritivo, melhor). Já o <title> que o Google
  // mostra no resultado de busca corta por volta de 60 caracteres — como
  // vários títulos de produto (principalmente Amazon) passam fácil de 90,
  // sem truncar aqui o Google cortava no meio de qualquer jeito, só que de
  // forma feia/aleatória em vez de terminar com "…".
  const fullTitle = `${offer.title} — ${formatBRL(offer.priceNew)}`;
  const seoTitle =
    offer.title.length > 55 ? `${offer.title.slice(0, 55).trimEnd()}… — ${formatBRL(offer.priceNew)}` : fullTitle;
  const description = offer.isOwnProduct
    ? `${formatBRL(offer.priceNew)} — confira essa oferta no Clickbaixo.`
    : `${formatBRL(offer.priceNew)} ${getPartnerNameWithPreposition(offer.affiliateUrl)} — confira essa oferta no Clickbaixo.`;
  const url = `${SITE_URL}/oferta/${offer.id}`;

  return {
    title: seoTitle,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: "Clickbaixo",
      locale: "pt_BR",
      type: "website",
      images: offer.imageUrl ? [{ url: ogImageUrl(offer.imageUrl) }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: offer.imageUrl ? [ogImageUrl(offer.imageUrl)] : undefined,
    },
  };
}

export default async function OfertaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ p?: string }>;
}) {
  const { id } = await params;
  const { p: partnerId } = await searchParams;
  const offers = await getOffers();
  const offer = offers.find((o) => o.id === id);
  if (!offer) notFound();

  const discount =
    offer.priceOld && offer.priceOld > offer.priceNew
      ? Math.round(100 - (offer.priceNew / offer.priceOld) * 100)
      : null;

  const productJsonLd = buildProductJsonLd(offer);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: offer.title, url: `${SITE_URL}/oferta/${offer.id}` },
  ]);

  return (
    <div className="flex-1 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ViewTracker />
      {partnerId && <PartnerClickTracker partnerId={partnerId} offerId={offer.id} />}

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
            Ver todas as ofertas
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

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-2xl mx-auto w-full pt-10">
        <div className="rounded-2xl border border-[#16181b]/10 overflow-hidden shadow-sm bg-white">
          <div className="relative aspect-square bg-white">
            {offer.imageUrl ? (
              <Image
                src={offer.imageUrl}
                alt={offer.title}
                fill
                sizes="(max-width: 640px) 100vw, 672px"
                className="object-contain p-8"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-black/55 text-sm">
                sem imagem
              </div>
            )}

            {discount !== null && (
              <span className="discount-ribbon absolute top-3 right-3 text-sm font-extrabold rounded-full px-3 py-1.5">
                -{discount}%
              </span>
            )}
          </div>

          <div className="p-5 sm:p-7 flex flex-col gap-3">
            {offer.isOwnProduct && (
              <span className="self-start text-[11px] font-extrabold uppercase tracking-wide rounded-full px-2.5 py-1 bg-accent/15 text-accent">
                Vendido pelo Clickbaixo
              </span>
            )}
            <h1 className="text-[#16181b] font-bold text-lg sm:text-xl leading-snug">
              {offer.title}
            </h1>

            {isOfferExpired(offer) && (
              <span className="self-start text-[11px] font-extrabold uppercase tracking-wide rounded-full px-2.5 py-1 bg-black/10 text-[#16181b]/70">
                Promoção relâmpago encerrada — preço pode ter mudado
              </span>
            )}

            <div className="flex flex-col gap-0.5">
              {offer.priceOld && (
                <span className="text-[#16181b]/55 text-sm line-through">
                  {formatBRL(offer.priceOld)}
                </span>
              )}
              <span className="text-accent text-3xl font-extrabold tracking-tight">
                {formatBRL(offer.priceNew)}
              </span>
              <span className="text-[#16181b]/55 text-xs mt-0.5">
                {offer.isOwnProduct
                  ? "Combina no WhatsApp · Clickbaixo"
                  : `à vista ou em parcelas · ${getPartnerName(offer.affiliateUrl)}`}
              </span>
            </div>

            {discount !== null && discount >= 35 && (
              <span className="hot-badge self-start text-[11px] font-extrabold uppercase tracking-wide rounded-full pl-1.5 pr-2.5 py-1 flex items-center gap-1">
                <FlameIcon className="w-3 h-3" />
                Top oferta
              </span>
            )}

            <a
              href={offer.affiliateUrl}
              target="_blank"
              rel={offer.isOwnProduct ? "noopener noreferrer" : "noopener noreferrer sponsored"}
              className="btn-primary mt-2 flex items-center justify-center gap-1.5 rounded-lg py-3.5 text-sm sm:text-base font-bold"
            >
              {offer.isOwnProduct
                ? "Chamar no WhatsApp"
                : `Ver oferta ${getPartnerNameWithPreposition(offer.affiliateUrl)}`}
              <ArrowRightIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 mt-8 text-sm font-semibold text-[var(--theme-primary)] hover:underline"
        >
          Ver outras ofertas <ArrowRightIcon className="w-4 h-4" />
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
