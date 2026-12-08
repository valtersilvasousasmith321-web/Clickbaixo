import Link from "next/link";
import type { CollectionInfo } from "@/lib/collections";
import { ArrowRightIcon, OrnamentIcon, GiftIcon, FlameIcon, StarIcon } from "@/components/icons";

// Ícone por coleção — puramente decorativo, cai no FlameIcon genérico pra
// qualquer slug novo que ainda não tenha um par aqui (ver active-collection.ts
// pra como adicionar uma coleção nova na rotação).
const COLLECTION_ICONS: Record<string, typeof FlameIcon> = {
  natal: OrnamentIcon,
  "black-friday": FlameIcon,
  "dia-das-criancas": GiftIcon,
  "12-12": StarIcon,
  "11-11": StarIcon,
};

export default function ActiveCollectionBanner({
  collection,
  count,
}: {
  collection: CollectionInfo;
  count: number;
}) {
  const Icon = COLLECTION_ICONS[collection.slug] ?? FlameIcon;

  return (
    <Link
      href={`/colecao/${collection.slug}`}
      className="active-collection-banner relative mt-2 inline-flex items-center gap-3 rounded-2xl px-5 py-3.5 text-left w-full max-w-xl mx-auto"
    >
      <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-white/15">
        <Icon className="w-5 h-5 text-white" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-xs sm:text-sm font-extrabold text-white uppercase tracking-wide">
          {collection.label}
        </span>
        <span className="block text-[11px] sm:text-xs text-white/75 truncate">
          {count} {count === 1 ? "oferta selecionada" : "ofertas selecionadas"} pra essa data
        </span>
      </span>
      <ArrowRightIcon className="w-4 h-4 text-white shrink-0" />
    </Link>
  );
}
