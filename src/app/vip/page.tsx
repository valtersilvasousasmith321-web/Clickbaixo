import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import { CheckBadgeIcon, BoltIcon, CrownIcon, SparkleIcon, BrandMarkIcon } from "@/components/icons";
import { CHRISTMAS_PROMO_PRICE, isChristmasPromoActive } from "@/lib/vip";

// Página renderizada por requisição (não estática) pra promoção de Natal
// aparecer/sumir sozinha nas datas certas, sem precisar de novo deploy.
export const dynamic = "force-dynamic";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

export const metadata: Metadata = {
  title: "Clickbaixo VIP",
  description:
    "Assine o Clickbaixo VIP por R$9,90/mês: navegue sem anúncio, receba o alerta de promoção relâmpago 1h antes de todo mundo e peça buscas personalizadas.",
};

const BENEFITS = [
  { title: "Sem anúncio", desc: "Navegue no site sem os banners de publicidade." },
  { title: "Alerta 1h antes", desc: "Receba o aviso de promoção relâmpago uma hora antes da geral." },
  {
    title: "Busca personalizada",
    desc: "Diga o que você quer e a gente garimpa a melhor opção pra você, comparando os afiliados.",
  },
];

export default function VipPage() {
  const promoActive = isChristmasPromoActive();

  return (
    <div className="vip-page-bg flex-1 flex flex-col">
      <ViewTracker />

      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
          <Link
            href="/vip/entrar"
            className="ml-auto text-white/70 hover:text-white text-xs sm:text-sm font-medium"
          >
            Já sou VIP
          </Link>
        </div>
      </nav>

      <main className="relative flex-1 px-4 sm:px-8 pb-16 max-w-2xl mx-auto w-full pt-12 sm:pt-16 text-center">
        <span className="vip-hero-blob w-56 h-56 -top-16 left-1/2 -translate-x-1/2" style={{ background: "#ffb703" }} />

        <span className="vip-badge-gold relative z-10 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide rounded-full px-3 py-1.5">
          <SparkleIcon className="w-3.5 h-3.5" />
          Clickbaixo VIP
        </span>

        <span className="relative z-10 mt-5 inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#ffb703]/15">
          <CrownIcon className="w-8 h-8 text-[#ffd166]" />
        </span>

        <h1 className="relative z-10 mt-4 text-3xl sm:text-4xl font-black text-white tracking-tight">
          Veja a oferta antes de todo mundo
        </h1>
        {promoActive ? (
          <p className="relative z-10 mt-3 text-white/60 text-sm sm:text-base">
            <span className="vip-badge-gold inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide rounded-full px-2.5 py-1 mr-1.5 align-middle">
              🎄 Promoção de Natal
            </span>
            1º mês por <span className="text-white font-extrabold">R${CHRISTMAS_PROMO_PRICE.toFixed(2).replace(".", ",")}</span>,
            depois R$9,90/mês — sem fidelidade, cancela quando quiser.
          </p>
        ) : (
          <p className="relative z-10 mt-3 text-white/60 text-sm sm:text-base">
            Por R$9,90/mês, sem fidelidade — cancela quando quiser.
          </p>
        )}

        <div className="relative z-10 mt-8 grid gap-3 text-left">
          {BENEFITS.map((b) => (
            <div key={b.title} className="vip-panel flex items-start gap-3 p-4">
              <span className="vip-icon-chip">
                <CheckBadgeIcon className="w-4 h-4" />
              </span>
              <span>
                <span className="block font-bold text-white text-sm">{b.title}</span>
                <span className="block text-white/55 text-xs mt-0.5">{b.desc}</span>
              </span>
            </div>
          ))}
        </div>

        <Link
          href="/vip/cadastro"
          className="btn-vip-gold relative z-10 mt-8 inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm sm:text-base font-extrabold"
        >
          <BoltIcon className="w-4 h-4" />
          Quero ser VIP
        </Link>

        <p className="relative z-10 mt-4 text-white/40 text-xs">
          Pagamento mensal via Pix, processado pelo Mercado Pago.
        </p>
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
