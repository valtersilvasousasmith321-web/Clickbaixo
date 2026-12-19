import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import { TopBannerAd, BottomBannerAd, InContentAd } from "@/components/HoroscopeAds";
import PerfilQuizClient from "@/components/PerfilQuizClient";
import { BrandMarkIcon, TargetIcon } from "@/components/icons";
import { SITE_URL, buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Qual é o Seu Perfil de Compras? Faça o Teste Grátis | Clickbaixo",
  description:
    "Responda 5 perguntas rápidas e descubra seu perfil de compras: gamer, tech, fitness, casa, beleza e muito mais. Teste grátis, sem cadastro — e já saia direto pras ofertas do seu estilo.",
  keywords: [
    "teste de perfil de compras",
    "qual é o seu perfil",
    "teste divertido",
    "quiz de compras",
    "perfil gamer tech fitness",
  ],
  alternates: { canonical: `${SITE_URL}/perfil-de-compras` },
  openGraph: {
    title: "Qual é o Seu Perfil de Compras?",
    description: "Teste rápido e grátis — descubra seu perfil e veja ofertas do seu estilo.",
    url: `${SITE_URL}/perfil-de-compras`,
    siteName: "Clickbaixo",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Qual é o Seu Perfil de Compras?",
    description: "Teste rápido e grátis — descubra seu perfil e veja ofertas do seu estilo.",
  },
};

const faqItems = [
  {
    question: "O teste de perfil de compras é gratuito?",
    answer:
      "Sim, é totalmente grátis e não precisa de cadastro. São só 5 perguntas rápidas e o resultado aparece na hora.",
  },
  {
    question: "Como o resultado é calculado?",
    answer:
      "Cada resposta que você escolhe aponta pra uma categoria de produto. No final, a categoria que mais apareceu nas suas respostas vira o seu perfil.",
  },
  {
    question: "Posso fazer o teste de novo?",
    answer:
      "Pode sim, quantas vezes quiser — tem um botão de \"fazer de novo\" logo depois do resultado.",
  },
  {
    question: "O resultado muda alguma coisa nas ofertas que eu vejo?",
    answer:
      "O teste te leva direto pra página da categoria que combina com o seu perfil, já cheia de ofertas daquele tipo de produto.",
  },
];

export default function PerfilDeComprasPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Clickbaixo", url: SITE_URL },
    { name: "Qual é o seu perfil de compras?", url: `${SITE_URL}/perfil-de-compras` },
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
          <TargetIcon className="w-6 h-6 text-[var(--theme-primary)]" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#16181b] tracking-tight text-center">
            Qual é o Seu Perfil de Compras?
          </h1>
        </div>
        <p className="text-[#16181b]/85 text-sm sm:text-base leading-relaxed max-w-xl mx-auto text-center mb-8">
          Responda 5 perguntas rápidas e descubra seu perfil — e já veja ofertas do seu jeito.
        </p>

        <PerfilQuizClient />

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
      </main>

      <BottomBannerAd />
      <SiteFooter />
    </div>
  );
}
