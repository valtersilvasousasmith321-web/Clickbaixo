import { SITE_INFO } from "@/lib/site-info";
import { GiftIcon } from "@/components/icons";

/**
 * Banners de indicação do Mercado Pago, em formato de cartões quadrados
 * lado a lado (grade) — cada um só aparece com o respectivo link
 * preenchido em site-info.ts (mercadoPagoIndiqueGanheUrl /
 * mercadoPagoContaNovaUrl / mercadoPagoLinkPagamentoUrl), pra não exibir
 * link quebrado.
 *
 * Bloco separado, independente do formulário "Quero receber" —
 * a pedido do usuário, pra não ficar tudo misturado dentro do mesmo
 * card. Fica logo abaixo (ou acima) da seção de inscrição, perto do
 * rodapé. Todos têm validade (ofertas por tempo limitado) — conferir/
 * trocar os links quando expirarem.
 */
export default function MercadoPagoBanners() {
  if (
    !SITE_INFO.mercadoPagoIndiqueGanheUrl &&
    !SITE_INFO.mercadoPagoContaNovaUrl &&
    !SITE_INFO.mercadoPagoLinkPagamentoUrl
  ) {
    return null;
  }

  return (
    <div className="px-4 sm:px-8 pb-12 max-w-3xl mx-auto w-full flex justify-center">
      <div className="grid grid-cols-3 gap-2 w-full max-w-xs sm:max-w-sm">
        {SITE_INFO.mercadoPagoIndiqueGanheUrl && (
          <a
            href={SITE_INFO.mercadoPagoIndiqueGanheUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mp-indique-cta relative aspect-square flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2 text-center text-white"
          >
            <GiftIcon className="w-5 h-5 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold leading-tight">
              Point Pro 3
              <br />
              86% OFF
            </span>
          </a>
        )}
        {SITE_INFO.mercadoPagoContaNovaUrl && (
          <a
            href={SITE_INFO.mercadoPagoContaNovaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mp-indique-cta relative aspect-square flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2 text-center text-white"
          >
            <GiftIcon className="w-5 h-5 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold leading-tight">
              Conta nova
              <br />
              R$20 OFF
            </span>
          </a>
        )}
        {SITE_INFO.mercadoPagoLinkPagamentoUrl && (
          <a
            href={SITE_INFO.mercadoPagoLinkPagamentoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mp-indique-cta relative aspect-square flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2 text-center text-white"
          >
            <GiftIcon className="w-5 h-5 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold leading-tight">
              Link de Pagto
              <br />
              40% OFF
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
