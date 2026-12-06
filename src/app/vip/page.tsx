import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import { CheckBadgeIcon, BoltIcon, FlameIcon } from "@/components/icons";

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
  return (
    <div className="flex-1 flex flex-col">
      <ViewTracker />

      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="font-extrabold text-white text-lg shrink-0">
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

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-2xl mx-auto w-full pt-12 sm:pt-16 text-center">
        <span className="prime-banner-badge inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide rounded-full px-3 py-1.5">
          <FlameIcon className="w-3.5 h-3.5" />
          Clickbaixo VIP
        </span>

        <h1 className="mt-4 text-3xl sm:text-4xl font-black text-[#16181b] tracking-tight">
          Veja a oferta antes de todo mundo
        </h1>
        <p className="mt-3 text-[#16181b]/65 text-sm sm:text-base">
          Por R$9,90/mês, sem fidelidade — cancela quando quiser.
        </p>

        <div className="mt-8 grid gap-3 text-left">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="flex items-start gap-3 rounded-2xl border border-[#16181b]/10 bg-white p-4 shadow-sm"
            >
              <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[color-mix(in_srgb,var(--theme-primary)_14%,white)]">
                <CheckBadgeIcon className="w-4 h-4 text-[var(--theme-primary)]" />
              </span>
              <span>
                <span className="block font-bold text-[#16181b] text-sm">{b.title}</span>
                <span className="block text-[#16181b]/60 text-xs mt-0.5">{b.desc}</span>
              </span>
            </div>
          ))}
        </div>

        <Link
          href="/vip/cadastro"
          className="btn-primary mt-8 inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm sm:text-base font-bold"
        >
          <BoltIcon className="w-4 h-4" />
          Quero ser VIP
        </Link>

        <p className="mt-4 text-[#16181b]/45 text-xs">
          Pagamento mensal via Pix, processado pelo Mercado Pago.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
