import Image from "next/image";
import type { Offer } from "@/lib/offers";

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function OfferCard({ offer }: { offer: Offer }) {
  const discount =
    offer.priceOld && offer.priceOld > offer.priceNew
      ? Math.round(100 - (offer.priceNew / offer.priceOld) * 100)
      : null;

  return (
    <a
      href={offer.affiliateUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className="offer-card rounded-xl overflow-hidden flex flex-col"
    >
      <div className="relative aspect-square bg-black/20">
        {offer.imageUrl ? (
          <Image
            src={offer.imageUrl}
            alt={offer.title}
            fill
            className="object-contain p-4"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30 text-sm">
            sem imagem
          </div>
        )}
        {discount !== null && (
          <span className="absolute top-2 right-2 btn-primary text-xs font-bold rounded-full px-2 py-1">
            -{discount}%
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <h3 className="text-white font-medium line-clamp-2">{offer.title}</h3>
        <div className="mt-auto flex items-baseline gap-2">
          {offer.priceOld && (
            <span className="text-white/40 text-sm line-through">
              {formatBRL(offer.priceOld)}
            </span>
          )}
          <span className="text-accent text-lg font-bold">
            {formatBRL(offer.priceNew)}
          </span>
        </div>
        <span className="mt-2 btn-primary text-center rounded-lg py-2 text-sm font-medium">
          Ver oferta na Amazon
        </span>
      </div>
    </a>
  );
}
