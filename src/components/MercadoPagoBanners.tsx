import { SITE_INFO } from "@/lib/site-info";
import { GiftIcon } from "@/components/icons";

/**
 * Banners de indicação do Mercado Pago — cada um só aparece com o
 * respectivo link preenchido em site-info.ts (mercadoPagoIndiqueGanheUrl /
 * mercadoPagoContaNovaUrl / mercadoPagoLinkPagamentoUrl), pra não exibir
 * link quebrado.
 *
 * Bloco próprio, separado do formulário "Quero receber" (a pedido do
 * usuário), com cartões maiores e horizontais em vez dos quadradinhos
 * apertados de antes — cada um agora traz um ícone, título, uma frase de
 * contexto (o que é a oferta) e um botão de ação próprio, bem mais fácil
 * de entender de cara. Todos têm validade (ofertas por tempo limitado) —
 * conferir/trocar os links quando expirarem.
 *
 * CARDS é exportado também pro bloco de "Compartilhar promoções" no /admin
 * (mesma lista, mesmo link, sem duplicar os dados em dois arquivos).
 */
export const CARDS = [
  {
    url: SITE_INFO.mercadoPagoIndiqueGanheUrl,
    title: "Maquininha Point Pro 3",
    discount: "86% OFF",
    description: "Aceite cartão no seu negócio com a maquininha do Mercado Pago, com desconto de indicação.",
    cta: "Quero a maquininha",
  },
  {
    url: SITE_INFO.mercadoPagoContaNovaUrl,
    title: "Conta nova Mercado Pago",
    discount: "R$20 OFF",
    description: "Baixe o app, abra sua conta e ganhe R$20 de desconto no seu primeiro pagamento.",
    cta: "Abrir conta grátis",
  },
  {
    url: SITE_INFO.mercadoPagoLinkPagamentoUrl,
    title: "Link de Pagamento",
    discount: "40% OFF",
    description: "Venda pelo WhatsApp ou redes sociais sem precisar de maquininha nem site próprio.",
    cta: "Criar meu link",
  },
] as const;

export default function MercadoPagoBanners() {
  const cards = CARDS.filter((c) => c.url);
  if (cards.length === 0) return null;

  return (
    <section
      aria-labelledby="mercado-pago-titulo"
      className="px-4 sm:px-8 pb-14 max-w-3xl mx-auto w-full"
    >
      <p
        id="mercado-pago-titulo"
        className="text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide text-[#16181b]/45 mb-3"
      >
        Parceiro Mercado Pago
      </p>

      <div className="flex flex-col gap-3">
        {cards.map((card) => (
          <a
            key={card.title}
            href={card.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mp-card group relative flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-2xl px-4 py-4 sm:px-5 sm:py-5 text-left"
          >
            <span className="flex items-center gap-3">
              <span className="mp-card-icon shrink-0 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full">
                <GiftIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>

              <span className="min-w-0 flex-1 sm:hidden">
                <span className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-sm text-[#16181b]">{card.title}</span>
                  <span className="mp-card-badge text-[10px] font-bold rounded-full px-2 py-0.5 whitespace-nowrap">
                    {card.discount}
                  </span>
                </span>
              </span>
            </span>

            <span className="min-w-0 flex-1">
              <span className="hidden sm:flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-base text-[#16181b]">{card.title}</span>
                <span className="mp-card-badge text-[11px] font-bold rounded-full px-2 py-0.5 whitespace-nowrap">
                  {card.discount}
                </span>
              </span>
              <span className="block text-xs sm:text-sm text-[#16181b]/60 mt-0.5 sm:mt-0.5 leading-snug">
                {card.description}
              </span>
            </span>

            <span className="mp-card-cta shrink-0 inline-flex items-center justify-center text-xs font-bold rounded-full px-3.5 py-2.5 sm:py-2 whitespace-nowrap group-hover:brightness-110 transition-all w-full sm:w-auto">
              {card.cta}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
