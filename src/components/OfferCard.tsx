"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Offer } from "@/lib/offers";
import { FlameIcon, ArrowRightIcon, ShareIcon, ClockIcon, HeartIcon } from "@/components/icons";
import { normalizeSearchText } from "@/lib/normalize-text";
import { relativeTimeFromNow } from "@/lib/relative-time";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { getDeviceId } from "@/lib/device-id";
import { getPartnerName, getPartnerNameWithPreposition } from "@/lib/partner-name";
import { isStaffMode } from "@/lib/staff-mode";

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// A partir de quantos cliques registrados mostramos o selo social
// ("já conferido por X pessoas"). Abaixo disso o número fica pequeno
// demais pra parecer prova social de verdade.
const SOCIAL_PROOF_THRESHOLD = 5;

export default function OfferCard({
  offer,
  priority = false,
  clickCount = 0,
}: {
  offer: Offer;
  priority?: boolean;
  clickCount?: number;
}) {
  const [favorited, setFavorited] = useState(false);

  useEffect(() => {
    setFavorited(isFavorite(offer.id));
  }, [offer.id]);

  const isMarketplace = Boolean(offer.marketplaceProductId);
  const href = isMarketplace ? `/marketplace/produto/${offer.marketplaceProductId}` : offer.affiliateUrl;
  const partnerName = isMarketplace || offer.isOwnProduct ? null : getPartnerName(offer.affiliateUrl);

  const discount =
    offer.priceOld && offer.priceOld > offer.priceNew
      ? Math.round(100 - (offer.priceNew / offer.priceOld) * 100)
      : null;

  const isHot = discount !== null && discount >= 35;

  function handleToggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setFavorited(toggleFavorite(offer.id));
  }

  function handleClick() {
    // Em "modo equipe" (ver src/lib/staff-mode.ts) esse clique é alguém do
    // próprio time testando/conferindo o site, não visitante real — não
    // conta no painel.
    if (isStaffMode()) return;
    // Conta o clique no painel /admin — não bloqueia o link, roda em paralelo.
    try {
      const data = JSON.stringify({
        offerId: offer.id,
        offerTitle: offer.title,
        deviceId: getDeviceId(),
        category: offer.category,
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/track/click",
          new Blob([data], { type: "application/json" })
        );
      } else {
        fetch("/api/track/click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: data,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // nunca deve impedir o clique de abrir a oferta
    }
  }

  async function handleShare(e: React.MouseEvent) {
    // Botão de compartilhar: não deve abrir o link da oferta nem contar como clique.
    e.preventDefault();
    e.stopPropagation();

    // Link da página individual da oferta (não a home com âncora): só assim
    // o WhatsApp/Telegram/etc mostram a foto do produto na prévia — eles
    // ignoram a âncora e sempre leem o og:image da URL, que na home é a
    // logo do site.
    const sharePath = isMarketplace ? `/marketplace/produto/${offer.marketplaceProductId}` : `/oferta/${offer.id}`;
    // "?origem=whatsapp" marca esse link pro painel de estatísticas saber
    // que a visita veio daqui quando alguém clicar — esse botão foi feito
    // pra compartilhar nos grupos de venda do WhatsApp (texto e formatação
    // pensados pra lá), e o navegador interno do WhatsApp normalmente não
    // manda o referrer pro site, então sem essa marcação a visita cairia
    // como "Direto/desconhecido" em vez de aparecer como WhatsApp.
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${sharePath}?origem=whatsapp`
        : `https://clickbaixo.com.br${sharePath}?origem=whatsapp`;
    // Texto padronizado pra compartilhar nos grupos de venda, no estilo que
    // o Valter pediu (com emoji — esse é só pro texto de divulgação no
    // WhatsApp, diferente do visual "sem emoji" do site em si): manchete de
    // desconto, título, preço antigo riscado + preço novo, e o link.
    // "~texto~" é tachado no próprio WhatsApp.
    const headline =
      discount !== null
        ? `🔥 ${discount}% OFF ${isMarketplace || offer.isOwnProduct ? "NO CLICKBAIXO" : getPartnerNameWithPreposition(offer.affiliateUrl).toUpperCase()}`
        : `🛒 Oferta ${isMarketplace || offer.isOwnProduct ? "no Clickbaixo" : getPartnerNameWithPreposition(offer.affiliateUrl)}`;
    const priceLine =
      discount !== null && offer.priceOld
        ? `❌ De ~${formatBRL(offer.priceOld)}~ por ${formatBRL(offer.priceNew)} à vista ou parcelado!`
        : `💰 ${formatBRL(offer.priceNew)} à vista ou parcelado!`;
    // Linha fixa (igual pra qualquer produto) no lugar da descrição que
    // variava por oferta — não dá pra gerar automático um diferencial de
    // verdade pra cada produto sem inventar informação. Celular usado tem
    // uma linha própria, avisando que é seminovo revisado (programa de
    // troca/trade-in do parceiro) — detalhe que pesa na decisão de compra.
    const perkLine =
      offer.category === "celular-usado"
        ? "✅ Seminovo testado e revisado (programa de troca), com garantia!"
        : "📦 Direto no Clickbaixo, aproveita antes que acabe!";
    const shareText = `${headline}\n${offer.title}\n${priceLine}\n${perkLine}\n👇 Pegue aqui: ${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Clickbaixo", text: shareText });
      } catch {
        // usuário cancelou o compartilhamento — tudo bem, não faz nada
      }
      return;
    }

    // Sem suporte ao compartilhamento nativo (ex.: desktop): abre direto no WhatsApp.
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <a
      href={href}
      target={isMarketplace ? undefined : "_blank"}
      rel={isMarketplace ? undefined : offer.isOwnProduct ? "noopener noreferrer" : "noopener noreferrer sponsored"}
      onClick={handleClick}
      id={`oferta-${offer.id}`}
      data-offer-card
      data-title={normalizeSearchText(offer.title)}
      data-category={offer.category}
      data-price={offer.priceNew}
      data-discount={discount ?? 0}
      data-created={new Date(offer.createdAt).getTime()}
      data-favorite={favorited}
      className="offer-card group rounded-2xl overflow-hidden flex flex-col scroll-mt-24"
    >
      <span className="offer-glow" aria-hidden="true" />

      <div className="offer-img-wrap relative aspect-square overflow-hidden">
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={favorited ? "Remover dos favoritos" : "Salvar nos favoritos"}
          aria-pressed={favorited}
          className="absolute bottom-2 left-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
        >
          <HeartIcon
            className={`w-4 h-4 ${favorited ? "text-red-500" : "text-white"}`}
          />
        </button>

        <button
          type="button"
          onClick={handleShare}
          aria-label="Compartilhar esta oferta"
          className="absolute bottom-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
        >
          <ShareIcon className="w-4 h-4" />
        </button>

        {offer.imageUrl ? (
          <Image
            src={offer.imageUrl}
            alt={offer.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            className="offer-img object-contain p-4"
            priority={priority}
            loading={priority ? undefined : "lazy"}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-black/55 text-sm">
            sem imagem
          </div>
        )}

        {isHot && (
          <span className="hot-badge absolute top-2 left-2 text-[10px] font-extrabold uppercase tracking-wide rounded-full pl-1.5 pr-2.5 py-1 flex items-center gap-1">
            <FlameIcon className="w-3 h-3" />
            Top oferta
          </span>
        )}

        {discount !== null && (
          <span className="discount-ribbon absolute top-2 right-2 text-xs font-extrabold rounded-full px-2.5 py-1">
            -{discount}%
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        {isMarketplace ? (
          <span className="self-start text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-accent/15 text-accent">
            Vendido por {offer.marketplaceSellerName}
          </span>
        ) : (
          offer.isOwnProduct ? (
            <span className="self-start text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-accent/15 text-accent">
              Vendido pelo Clickbaixo
            </span>
          ) : (
            offer.category === "celular-usado" && (
              <span className="self-start text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-accent/15 text-accent">
                Seminovo testado e revisado
              </span>
            )
          )
        )}
        <h3 className="text-[#16181b] font-semibold text-sm leading-snug line-clamp-2 min-h-[2.5rem]">
          {offer.title}
        </h3>

        <div className="mt-auto flex flex-col gap-0.5">
          {offer.priceOld && (
            <span className="text-[#16181b]/65 text-xs line-through">
              {formatBRL(offer.priceOld)}
            </span>
          )}
          <span className="text-accent text-xl font-extrabold tracking-tight">
            {formatBRL(offer.priceNew)}
          </span>
          <span className="text-[#16181b]/55 text-[11px]">
            {isMarketplace
              ? "Compra protegida · Marketplace Clickbaixo"
              : offer.isOwnProduct
                ? "Combina no WhatsApp · Clickbaixo"
                : `à vista ou em parcelas · ${partnerName}`}
          </span>
          {/* Qualquer parceiro de afiliado pode mudar o preço depois que a
              oferta é publicada aqui (promoção relâmpago, fim de cupom etc.)
              — a AliExpress e a Shopee são as que mais fazem isso, mas
              Amazon e Mercado Livre também mudam preço com o tempo. Esse
              aviso deixa claro pra quem visita (e pro programa de afiliados
              de cada parceiro) que o valor exibido é uma referência do
              momento da publicação, não um preço fixo — reduz o risco de
              penalidade por "informação do site" desatualizada em qualquer
              um dos parceiros, não só na AliExpress. */}
          {!isMarketplace && !offer.isOwnProduct && (
            <span className="text-[#16181b]/45 text-[10px] italic">
              Preço pode variar · confira o valor atual na loja
            </span>
          )}
          <span className="flex items-center gap-1 text-[#16181b]/50 text-[10px] mt-0.5">
            <ClockIcon className="w-3 h-3 shrink-0" />
            {relativeTimeFromNow(offer.createdAt)}
          </span>
          {clickCount >= SOCIAL_PROOF_THRESHOLD && (
            <span className="flex items-center gap-1 text-accent/80 text-[10px] font-semibold">
              <FlameIcon className="w-3 h-3 shrink-0" />
              já conferido por {clickCount}+ pessoas
            </span>
          )}
        </div>

        <span className="btn-primary mt-1 flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-bold">
          {isMarketplace
            ? "Comprar com Pix"
            : offer.isOwnProduct
              ? "Chamar no WhatsApp"
              : `Ver oferta ${getPartnerNameWithPreposition(offer.affiliateUrl)}`}
          <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
