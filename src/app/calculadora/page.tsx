import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import { TopBannerAd, BottomBannerAd, InContentAd } from "@/components/HoroscopeAds";
import CalculadoraClient from "@/components/CalculadoraClient";
import { BrandMarkIcon, CalculatorIcon } from "@/components/icons";
import { SITE_URL, buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Calculadora de Parcelamento e Desconto Online Grátis | Clickbaixo",
  description:
    "Simule o valor das parcelas com ou sem juros e calcule o desconto real de qualquer promoção. Calculadora online grátis, sem cadastro, com resultado na hora.",
  keywords: [
    "calculadora de parcelamento",
    "simulador de parcelas",
    "calculadora de desconto",
    "calcular desconto online",
    "quanto fica parcelado",
  ],
  alternates: { canonical: `${SITE_URL}/calculadora` },
  openGraph: {
    title: "Calculadora de Parcelamento e Desconto",
    description: "Simule parcelas e calcule o desconto real de qualquer promoção. Grátis e sem cadastro.",
    url: `${SITE_URL}/calculadora`,
    siteName: "Clickbaixo",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Calculadora de Parcelamento e Desconto",
    description: "Simule parcelas e calcule o desconto real de qualquer promoção. Grátis e sem cadastro.",
  },
};

const faqItems = [
  {
    question: "A calculadora de parcelamento considera juros?",
    answer:
      "Sim. Você pode simular parcelamento sem juros (dividindo o valor igualmente) ou com juros ao mês, usando a mesma fórmula de financiamento usada pelas lojas e bancos (Tabela Price).",
  },
  {
    question: "Como a calculadora de desconto calcula o percentual real?",
    answer:
      "Ela compara o preço original com o preço final e calcula o percentual de economia de verdade — útil pra conferir se um \"desconto\" anunciado bate com a conta.",
  },
  {
    question: "Preciso me cadastrar pra usar?",
    answer: "Não. As duas calculadoras são gratuitas, sem cadastro e o resultado aparece na hora, enquanto você digita.",
  },
  {
    question: "Os dados que eu digito ficam salvos em algum lugar?",
    answer: "Não. O cálculo é feito só no seu navegador — nada é enviado ou guardado em servidor nenhum.",
  },
];

export default function CalculadoraPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: "Calculadora de Parcelamento e Desconto", url: `${SITE_URL}/calculadora` },
  ]);
  const faqJsonLd = buildFaqJsonLd(faqItems);

  return (
    <div className="flex-1 flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <ViewTracker />

      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
          <Link href="/" className="ml-auto text-white/60 hover:text-white text-xs sm:text-sm font-medium">
            Ver todas as categorias
          </Link>
        </div>
      </nav>

      <TopBannerAd />

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-8">
        <div className="flex items-center gap-2 mb-3 justify-center">
          <CalculatorIcon className="w-6 h-6 text-[var(--theme-primary)]" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight text-center">
            Calculadora de Parcelamento e Desconto
          </h1>
        </div>
        <p className="text-[#16181b]/85 text-sm sm:text-base leading-relaxed max-w-xl mx-auto text-center mb-8">
          Simule o valor das parcelas ou confira se o desconto de uma promoção é real — grátis e na hora.
        </p>

        <CalculadoraClient />

        <InContentAd />

        <div className="max-w-2xl mx-auto mt-6">
          <h2 className="section-label mb-3">Perguntas frequentes</h2>
          <div className="flex flex-col gap-3">
            {faqItems.map((item) => (
              <details key={item.question} className="guide-card rounded-xl p-4">
                <summary className="font-bold text-[#16181b] text-sm cursor-pointer">
                  {item.question}
                </summary>
                <p className="text-[#16181b]/85 text-sm leading-relaxed mt-2">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="max-w-2xl mx-auto mt-8 text-center">
          <Link
            href="/"
            className="text-[var(--theme-primary)] hover:underline text-sm font-semibold"
          >
            Ver ofertas do dia no Clickbaixo →
          </Link>
        </div>
      </main>

      <BottomBannerAd />
      <SiteFooter />
    </div>
  );
}
