import Link from "next/link";
import type { CSSProperties } from "react";
import type { CollectionInfo } from "@/lib/collections";
import { ArrowRightIcon, OrnamentIcon, GiftIcon, FlameIcon, StarIcon, SparkleIcon } from "@/components/icons";

// Visual por coleção — cada uma com sua própria paleta e "selo" de topo,
// pra parecer uma vitrine de verdade da época (não um banner genérico só
// trocando o texto). As cores do Natal batem com o tema sazonal ativo
// (ver lib/themes.ts: primary #c23b3b, accent #976e09), com um terceiro
// tom verde entrando só aqui, no degradê, pra fechar a combinação
// vermelho/dourado/verde sem mudar a paleta do resto do site.
const COLLECTION_STYLES: Record<
  string,
  {
    Icon: typeof FlameIcon;
    eyebrow: string;
    gradient: string;
    glow: string;
    ring: string;
  }
> = {
  natal: {
    Icon: OrnamentIcon,
    eyebrow: "🎄 Ofertas da Época",
    gradient: "linear-gradient(120deg, #c23b3b 0%, #8f2f3f 45%, #1f6b42 100%)",
    glow: "rgba(224, 184, 75, 0.55)",
    ring: "#e0b84b",
  },
  "black-friday": {
    Icon: FlameIcon,
    eyebrow: "🔥 Direto da Black Friday",
    gradient: "linear-gradient(120deg, #0b0b0f 0%, #26181f 55%, #d1a01a 130%)",
    glow: "rgba(209, 160, 26, 0.5)",
    ring: "#d1a01a",
  },
  "dia-das-criancas": {
    Icon: GiftIcon,
    eyebrow: "🎈 Dia das Crianças",
    gradient: "linear-gradient(120deg, #ff6b6b 0%, #ffa94d 50%, #4dabf7 100%)",
    glow: "rgba(255, 169, 77, 0.5)",
    ring: "#ffffff",
  },
  "12-12": {
    Icon: StarIcon,
    eyebrow: "✨ Megaoferta 12.12",
    gradient: "linear-gradient(120deg, #7b2ff7 0%, #c91e6b 55%, #ff5e62 100%)",
    glow: "rgba(201, 30, 107, 0.5)",
    ring: "#ffd166",
  },
  "11-11": {
    Icon: SparkleIcon,
    eyebrow: "✨ Dia do Solteiro 11.11",
    gradient: "linear-gradient(120deg, #ff5e62 0%, #c91e6b 55%, #7b2ff7 100%)",
    glow: "rgba(255, 94, 98, 0.5)",
    ring: "#ffd166",
  },
};

export default function ActiveCollectionBanner({
  collection,
  count,
}: {
  collection: CollectionInfo;
  count: number;
}) {
  const style = COLLECTION_STYLES[collection.slug] ?? {
    Icon: FlameIcon,
    eyebrow: "✨ Seleção da Época",
    gradient: "linear-gradient(120deg, var(--theme-primary), var(--theme-accent))",
    glow: "rgba(0,0,0,0.35)",
    ring: "#ffffff",
  };
  const { Icon } = style;

  return (
    <Link
      href={`/colecao/${collection.slug}`}
      className="collection-spotlight relative mt-3 flex items-center gap-4 rounded-3xl px-5 py-4 sm:px-7 sm:py-5 w-full max-w-2xl mx-auto"
      style={
        {
          background: style.gradient,
          boxShadow: `0 14px 36px -10px ${style.glow}, 0 1px 0 rgba(255,255,255,0.18) inset`,
          "--ring-color": style.ring,
        } as CSSProperties
      }
    >
      {/* overflow-hidden fica só aqui, num wrapper interno do brilho —
          antes estava no Link inteiro e cortava o topo do selo "Ofertas
          da Época" (que fica de propósito um pouco pra fora da caixa,
          com -top-2.5, pra parecer uma etiqueta por cima do banner). */}
      <span className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none" aria-hidden="true">
        <span className="collection-spotlight-sheen" />
      </span>

      <span className="collection-spotlight-badge absolute -top-2.5 left-5 sm:left-7 text-[10px] sm:text-xs font-extrabold uppercase tracking-wide rounded-full px-3 py-1">
        {style.eyebrow}
      </span>

      <span className="collection-spotlight-icon w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
      </span>

      <span className="flex-1 min-w-0">
        <span className="block text-base sm:text-xl font-black text-white tracking-tight drop-shadow-sm truncate">
          {collection.label}
        </span>
        <span className="block text-[11px] sm:text-sm text-white/85 font-medium">
          {count} {count === 1 ? "oferta selecionada" : "ofertas selecionadas"} — aproveite antes que acabe
        </span>
      </span>

      <span className="collection-spotlight-cta hidden sm:inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16181b] rounded-full px-4 py-2 shrink-0">
        Ver ofertas
        <ArrowRightIcon className="w-3.5 h-3.5" />
      </span>
      <ArrowRightIcon className="w-5 h-5 text-white shrink-0 sm:hidden" />
    </Link>
  );
}
