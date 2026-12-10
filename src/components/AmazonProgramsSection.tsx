import {
  CrownIcon,
  TvIcon,
  BookIcon,
  SparkleIcon,
  GiftIcon,
  CheckBadgeIcon,
  PlayCircleIcon,
  ArrowRightIcon,
} from "@/components/icons";

/**
 * Vitrine dos "programas especiais" da Amazon (Prime, Prime Video, Kindle+,
 * Amazon Music Unlimited, Lista do bebê, Cartão Amazon) — cada cadastro
 * feito através do nosso link rende uma comissão de recompensa própria,
 * separada da comissão de produto. A pedido do usuário: mesmo tratamento
 * visual elegante dos cards do Mercado Pago (.mp-card), só que com a
 * identidade visual da Amazon (preto/laranja) pra não confundir os dois
 * parceiros, colocada perto da vitrine de anúncios do rodapé.
 *
 * affiliateUrl() repete o padrão usado nos links de produto: anexa
 * tag=valterviagens-20 na URL do programa.
 *
 * PROGRAMS e affiliateUrl são exportados também pra alimentar o bloco de
 * "Compartilhar promoções" no /admin (mesma lista, mesmo link, sem duplicar
 * os dados em dois arquivos).
 */
const AFFILIATE_TAG = "valterviagens-20";

export function affiliateUrl(url: string) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}tag=${AFFILIATE_TAG}`;
}

export const PROGRAMS = [
  {
    url: "https://www.amazon.com.br/associadosprime",
    icon: CrownIcon,
    title: "Amazon Prime",
    description: "Frete rápido e grátis, Prime Video, Amazon Music e mais — teste grátis por 30 dias.",
    cta: "Assinar o Prime",
  },
  {
    url: "https://www.primevideo.com",
    icon: TvIcon,
    title: "Prime Video",
    description: "Filmes, séries e originais Amazon. Cadastro ou teste grátis em poucos cliques.",
    cta: "Assistir agora",
  },
  {
    url: "https://www.amazon.com.br/kindleunlimited",
    icon: BookIcon,
    title: "Kindle+",
    description: "Milhares de livros, revistas e audiobooks liberados por assinatura.",
    cta: "Assinar Kindle+",
  },
  {
    url: "https://amazon.com.br/music/unlimited",
    icon: SparkleIcon,
    title: "Amazon Music Unlimited",
    description: "Músicas e podcasts sem limite, em qualidade alta, com teste grátis.",
    cta: "Ouvir grátis",
  },
  {
    url: "https://www.amazon.com.br/listadobebe",
    icon: GiftIcon,
    title: "Lista do Bebê",
    description: "Monte a lista de presentes do seu bebê e receba benefícios exclusivos da Amazon.",
    cta: "Criar minha lista",
  },
  {
    url: "https://www.amazon.com.br/associadoscartaoamazon",
    icon: CheckBadgeIcon,
    title: "Cartão Amazon Prime",
    description: "Cartão de crédito Amazon com cashback e vantagens em todas as compras.",
    cta: "Pedir o cartão",
  },
] as const;

// "Tabela A" da Amazon — links oficiais de cada canal do Prime Video
// Channels disponível no Brasil (R$5 de comissão por teste grátis ou
// assinatura paga). Cada canal tem o próprio link com "benefitId", por
// isso não dá pra usar um card igual aos de cima — vira uma lista de
// botões compactos dentro de um card só, pra não lotar a vitrine.
export const PRIME_VIDEO_CHANNELS = [
  { name: "STARZPLAY", url: "https://www.primevideo.com/offers/?benefitId=starzplaybr" },
  { name: "Noggin", url: "https://www.primevideo.com/offers/?benefitId=nogginbr" },
  { name: "Paramount+", url: "https://www.primevideo.com/offers/?benefitId=paramountplusbr" },
  { name: "MGM", url: "https://www.primevideo.com/offers/?benefitId=mgmbr" },
  { name: "Looke", url: "https://www.primevideo.com/offers/?benefitId=lookebr" },
  { name: "Premiere", url: "https://www.primevideo.com/offers/?benefitId=premierefcbr" },
  { name: "Reserva Imovision", url: "https://www.primevideo.com/offers/?benefitId=imovisionbr" },
  { name: "Discovery+", url: "https://www.primevideo.com/offers/?benefitId=discoveryplusbr" },
  { name: "Stingray", url: "https://www.primevideo.com/offers/?benefitId=stingraybr" },
  { name: "Adrenalina Pura", url: "https://www.primevideo.com/offers/?benefitId=adrenalinapurabr" },
  { name: "Love Nature", url: "https://www.primevideo.com/offers/?benefitId=lovenaturebr" },
] as const;

export default function AmazonProgramsSection() {
  return (
    <section
      aria-labelledby="amazon-programas-titulo"
      className="px-4 sm:px-8 pb-14 max-w-5xl mx-auto w-full"
    >
      <p
        id="amazon-programas-titulo"
        className="text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide text-[#16181b]/45 mb-3"
      >
        Programas Amazon
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PROGRAMS.map((program) => {
          const Icon = program.icon;
          return (
            <a
              key={program.title}
              href={affiliateUrl(program.url)}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="amz-program-card group relative flex items-center gap-3 sm:gap-4 rounded-2xl px-4 py-4 sm:px-5 sm:py-5 text-left"
            >
              <span className="amz-program-icon shrink-0 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full">
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-sm sm:text-base text-[#16181b]">
                  {program.title}
                </span>
                <span className="block text-xs sm:text-sm text-[#16181b]/60 mt-0.5 leading-snug">
                  {program.description}
                </span>
              </span>

              <span className="amz-program-cta shrink-0 hidden sm:inline-flex items-center justify-center text-xs font-bold rounded-full px-3.5 py-2.5 whitespace-nowrap group-hover:brightness-110 transition-all">
                {program.cta}
              </span>
              <span className="amz-program-arrow shrink-0 sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-full">
                <ArrowRightIcon className="w-4 h-4" />
              </span>
            </a>
          );
        })}
      </div>

      <div className="amz-program-card rounded-2xl px-4 py-4 sm:px-5 sm:py-5 mt-3">
        <p className="font-extrabold text-sm sm:text-base text-[#16181b]">Prime Video Channels</p>
        <p className="text-xs sm:text-sm text-[#16181b]/60 mt-0.5 mb-3 leading-snug">
          Canais extras dentro do Prime Video — teste grátis pra quem já é assinante Prime. Escolha o canal:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {PRIME_VIDEO_CHANNELS.map((channel) => (
            <a
              key={channel.name}
              href={affiliateUrl(channel.url)}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="amz-channel-chip group flex items-center gap-2 rounded-xl px-3 py-2.5 transition-all"
            >
              <span className="amz-channel-icon shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full">
                <PlayCircleIcon className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[#16181b] truncate">{channel.name}</span>
                <span className="amz-channel-badge block text-[10px] font-bold mt-0.5">Teste grátis</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
