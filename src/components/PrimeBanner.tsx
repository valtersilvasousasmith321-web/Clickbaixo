import { BoltIcon } from "@/components/icons";

// Banner discreto do Amazon Prime (teste grátis) — monetização extra que não
// depende de venda de produto: a Amazon paga um bônus fixo por assinatura
// qualificada feita através do link, usando a mesma tag de afiliado já
// aprovada (sem precisar de nenhum cadastro novo). Fica entre "Promoções
// Imperdíveis" e a primeira categoria (TVs), um espaço que antes ficava vazio.
const PRIME_URL = "https://www.amazon.com.br/amazonprime?tag=valterviagens-20";

export default function PrimeBanner() {
  return (
    <div className="mb-10">
      <a
        href={PRIME_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group flex items-center gap-3 sm:gap-4 rounded-2xl border border-[#16181b]/10 bg-gradient-to-r from-[#232f3e] to-[#37475a] px-4 py-3.5 sm:px-6 sm:py-4 shadow-sm hover:shadow-md transition-shadow"
      >
        <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#00a8e1]/20">
          <BoltIcon className="w-5 h-5 text-[#00a8e1]" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm sm:text-base font-bold text-white leading-tight">
            Ainda não tem Amazon Prime?
          </span>
          <span className="block text-xs sm:text-sm text-white/70 leading-tight mt-0.5">
            Teste grátis por 30 dias — frete rápido e grátis em milhões de produtos.
          </span>
        </span>
        <span className="shrink-0 text-xs sm:text-sm font-bold text-[#232f3e] bg-[#00a8e1] rounded-full px-3.5 py-2 whitespace-nowrap group-hover:brightness-110 transition">
          Testar grátis
        </span>
      </a>
    </div>
  );
}
