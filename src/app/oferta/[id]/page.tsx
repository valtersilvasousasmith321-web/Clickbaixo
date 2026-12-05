import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getOffers } from "@/lib/offers";
import { ArrowRightIcon, FlameIcon } from "@/components/icons";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import PartnerClickTracker from "@/components/PartnerClickTracker";
import { buildProductJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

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

  const title = `${offer.title} — ${formatBRL(offer.priceNew)}`;
  const description = `${formatBRL(offer.priceNew)} na Amazon — confira essa oferta no Clickbaixo.`;
  const url = `${SITE_URL}/oferta/${offer.id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Clickbaixo",
      locale: "pt_BR",
      type: "website",
      images: offer.imageUrl ? [{ url: offer.imageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: offer.imageUrl ? [offer.imageUrl] : undefined,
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
          <Link href="/" className="font-extrabold text-white text-lg shrink-0">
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
                  : "à vista ou em parcelas · Amazon"}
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
              {offer.isOwnProduct ? "Chamar no WhatsApp" : "Ver oferta na Amazon"}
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
      </main>

      <SiteFooter />
    </div>
  );
}
