import { BoltIcon, CheckBadgeIcon, SparkleIcon } from "@/components/icons";

// Banner do Amazon Prime (teste grátis) — monetização extra que não depende
// de venda de produto: a Amazon paga um bônus fixo por assinatura
// qualificada feita através do link, usando a mesma tag de afiliado já
// aprovada (sem precisar de nenhum cadastro novo). Fica entre "Promoções
// Imperdíveis" e a primeira categoria (TVs). Sem logo/marca da Amazon (não
// é permitido pro afiliado usar) — o efeito "chamativo" vem só de cor,
// brilho e animação.
const PRIME_URL = "https://www.amazon.com.br/amazonprime?tag=valterviagens-20";

const BENEFITS = ["Frete grátis e rápido", "Filmes e séries inclusos", "Música sem anúncio"];

export default function PrimeBanner() {
  return (
    <div className="mb-10">
      <a
        href={PRIME_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="prime-banner group relative flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 rounded-2xl px-5 py-5 sm:px-8 sm:py-6"
      >
        <span className="prime-banner-blob w-40 h-40 -top-10 -left-10" style={{ background: "#00a8e1" }} />
        <span className="prime-banner-blob w-48 h-48 -bottom-16 -right-10" style={{ background: "#ff9500" }} />

        <span className="prime-banner-badge absolute top-3 right-3 sm:top-4 sm:right-4 text-[10px] sm:text-xs font-extrabold uppercase tracking-wide rounded-full px-2.5 py-1 flex items-center gap-1 z-10">
          <SparkleIcon className="w-3 h-3" />
          Grátis por 30 dias
        </span>

        <span className="prime-banner-ring shrink-0 inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#00a8e1]/20 relative z-10">
          <BoltIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[#00d2ff]" />
        </span>

        <span className="flex-1 min-w-0 relative z-10">
          <span className="block text-base sm:text-xl font-extrabold text-white leading-tight">
            Que tal nunca mais pagar frete?
          </span>
          <span className="block text-xs sm:text-sm text-white/70 leading-snug mt-1">
            Teste o Amazon Prime de graça e já aproveite:
          </span>

          <span className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
            {BENEFITS.map((benefit) => (
              <span
                key={benefit}
                className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-white/90"
              >
                <CheckBadgeIcon className="w-3.5 h-3.5 text-[#00d2ff] shrink-0" />
                {benefit}
              </span>
            ))}
          </span>
        </span>

        <span className="prime-banner-cta shrink-0 text-sm sm:text-base font-extrabold text-[#06202e] rounded-full px-5 py-3 sm:px-6 sm:py-3.5 whitespace-nowrap text-center z-10">
          Quero testar grátis
        </span>
      </a>
    </div>
  );
}
