import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import ViewTracker from "@/components/ViewTracker";
import { getApprovedProducts } from "@/lib/marketplace";
import { BrandMarkIcon } from "@/components/icons";

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Aba separada do marketplace de vendedores terceiros — propositalmente
// não mistura com as ofertas de afiliado nem com os produtos próprios do
// Valter (que ficam na grade normal da home/categorias). Cadastro de
// vendedor, listagem de produtos aprovados e checkout já estão no ar; o
// split automático de pagamento ainda não (repasse ao vendedor é manual,
// ver nota em src/lib/marketplace.ts).

export const dynamic = "force-dynamic";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

export const metadata: Metadata = {
  title: "Marketplace — Clickbaixo",
  description: "Compre e venda com outros vendedores dentro do Clickbaixo.",
};

export default async function MarketplacePage() {
  const products = await getApprovedProducts();

  return (
    <div className="flex-1 flex flex-col">
      <ViewTracker />

      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
          <span className="text-white/70 text-xs sm:text-sm font-semibold">Marketplace</span>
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

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-10">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="text-4xl mb-3">🛍️</div>
          <h1 className="text-2xl font-extrabold text-[#16181b]">Marketplace Clickbaixo</h1>
          <p className="text-[#16181b]/60 text-sm mt-3 max-w-md">
            Produtos de outros vendedores, com cadastro verificado e compra segura — o pagamento
            só é repassado ao vendedor depois que a entrega é confirmada.
          </p>
          <Link
            href="/marketplace/vender"
            className="btn-primary mt-6 rounded-full px-6 py-3 text-sm font-bold"
          >
            Quero anunciar aqui
          </Link>
        </div>

        {products.length === 0 ? (
          <p className="text-center text-[#16181b]/50 text-sm">
            Nenhum produto anunciado ainda — seja o primeiro a vender aqui!
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <Link
                key={p.id}
                href={`/marketplace/produto/${p.id}`}
                className="offer-card rounded-xl overflow-hidden flex flex-col"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- URL arbitrária enviada pelo vendedor, fora do domínio do Next/Image */}
                <img src={p.imageUrl} alt={p.title} className="w-full aspect-square object-cover" />
                <div className="p-3 flex flex-col gap-1">
                  <p className="text-sm font-semibold text-[#16181b] line-clamp-2">{p.title}</p>
                  <p className="text-accent font-extrabold">{formatBRL(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <div className="hidden sm:block">
        <AdSlotAdsterra
          width={ADSTERRA.bottomDesktop.width}
          height={ADSTERRA.bottomDesktop.height}
          adKey={ADSTERRA.bottomDesktop.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
        />
      </div>
      <div className="sm:hidden">
        <AdSlotAdsterra
          width={ADSTERRA.bottomMobile.width}
          height={ADSTERRA.bottomMobile.height}
          adKey={ADSTERRA.bottomMobile.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
        />
      </div>

      <SiteFooter />
    </div>
  );
}
