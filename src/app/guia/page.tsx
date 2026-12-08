import type { Metadata } from "next";
import Link from "next/link";
import { getActiveOffers } from "@/lib/offers";
import { getApprovedProductsAsOffers } from "@/lib/marketplace";
import { GUIDES, getGuideOffers } from "@/lib/guides";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import { ArrowRightIcon, BrandMarkIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const SITE_URL = "https://clickbaixo.com.br";

export const metadata: Metadata = {
  title: "Guias de Compra — Clickbaixo",
  description:
    "Guias de compra do Clickbaixo: as melhores opções do catálogo por categoria e faixa de preço, pra ajudar a escolher sem perder tempo comparando.",
  alternates: { canonical: `${SITE_URL}/guia` },
};

export default async function GuiasIndexPage() {
  const [baseOffers, marketplaceOffers] = await Promise.all([
    getActiveOffers(),
    getApprovedProductsAsOffers(),
  ]);
  const allOffers = [...baseOffers, ...marketplaceOffers];

  // Mesma regra das coleções: só lista guia que já tem produto de verdade —
  // a própria página /guia/[slug] dá 404 nesse caso.
  const guidesWithCount = GUIDES.map((guide) => ({
    guide,
    count: getGuideOffers(guide, allOffers).length,
  })).filter((g) => g.count > 0);

  return (
    <div className="flex-1 flex flex-col">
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

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight mb-3">
          Guias de Compra
        </h1>
        <p className="text-[#16181b]/70 text-sm sm:text-base leading-relaxed max-w-2xl mb-8">
          Seleções do catálogo do Clickbaixo organizadas por categoria e faixa de preço, pra
          ajudar a escolher sem precisar comparar oferta por oferta.
        </p>

        {guidesWithCount.length === 0 ? (
          <p className="text-[#16181b]/60">Nenhum guia disponível no momento.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {guidesWithCount.map(({ guide, count }) => {
              const Icon = CATEGORY_ICONS[guide.category];
              return (
                <Link
                  key={guide.slug}
                  href={`/guia/${guide.slug}`}
                  className="guide-card rounded-2xl p-5 flex items-start gap-3"
                >
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-[var(--theme-primary)]/10">
                    <Icon className="w-5 h-5 text-[var(--theme-primary)]" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold text-[#16181b] text-sm sm:text-base">
                      {guide.title}
                    </span>
                    <span className="block text-[#16181b]/55 text-xs sm:text-sm mt-1">
                      {count} {count === 1 ? "opção selecionada" : "opções selecionadas"}
                    </span>
                  </span>
                  <ArrowRightIcon className="w-4 h-4 text-[#16181b]/40 shrink-0 mt-1" />
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
