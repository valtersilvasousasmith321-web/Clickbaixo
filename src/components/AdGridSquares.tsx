import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import AdSlot from "@/components/AdSlot";
import { WhatsAppIcon } from "@/components/icons";

// Link de convite do grupo de WhatsApp de ofertas do Clickbaixo — enviado
// pelo usuário em 2026-12-09. Troca aqui se o link do grupo mudar (ex.:
// grupo lotou e precisou criar um novo).
export const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/LgshlBUCCtNDKCiPMKPVrc?s=cl&p=a&iam=2";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";

/**
 * Vitrine de publicidade perto do rodapé, depois dos banners do Mercado
 * Pago — a pedido do usuário.
 *
 * São 4 espaços (não 3), organizados num grid de verdade igual ao dos
 * cards de oferta — 2 colunas (2 em cima, 2 embaixo) no computador/tablet,
 * mas empilhados numa coluna só (um embaixo do outro) no celular, pra cada
 * quadrado ficar no tamanho grande do anúncio do meio do feed (300x250)
 * sem espremer dois lado a lado numa tela estreita. Cada espaço fica
 * dentro do seu próprio card, com cantos arredondados, fundo e borda
 * iguais aos .offer-card, e uma etiqueta em cima dizendo qual rede está
 * ali. Nada solto/jogado: cada anúncio fica contido dentro do card,
 * centralizado.
 *
 * Ocupação atual:
 * 1. Adsterra — reaproveita a key "midFeed" 300x250 já usada no meio do feed.
 * 2. Advertica — código novo (bloco "u6475295c50") enviado pelo usuário em
 *    2026-12-09, depois que o bloco antigo (removido em 2026-12-04 por fill
 *    rate baixo) não estava preenchendo nada.
 * 3. Banner próprio (não é anúncio de terceiro) divulgando o grupo de
 *    WhatsApp de ofertas do Clickbaixo — a pedido do usuário, aproveitando
 *    um dos espaços que ainda estava vazio.
 * 4. Advertica de novo — bloco "g7b4452281c" (placementName=clickbaixo),
 *    o código ORIGINAL de 300x250 que já tinha sido usado antes de a
 *    Advertica ser removida em 2026-12-04 por fill rate baixo (diferente
 *    do bloco "u6475295c50" do espaço 2, que é o novo, placementName=
 *    MetaDocExpress). A pedido do usuário: colocar de volta pra ver se
 *    esse também passa a preencher.
 */
const SQUARE_SIZE = { width: 300, height: 250 } as const;

const ADSTERRA_SQUARE = {
  key: "11cc98364254e7ad3808c8caa67068ad", // mesma key do midFeed (300x250)
} as const;

const ADVERTICA_SQUARE = {
  adClass: "u6475295c50",
  domain: "//data527.click",
  affQuery: "/f0ed67e60ca0a73206da/6475295c50/?placementName=MetaDocExpress",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;

// Bloco original da Advertica (300x250), de antes de ela ter sido removida
// em 2026-12-04 — voltando pro 4º espaço a pedido do usuário.
const ADVERTICA_SQUARE_2 = {
  adClass: "g7b4452281c",
  domain: "//data527.click",
  affQuery: "/2d7ad2d5af92a38fd92e/7b4452281c/?placementName=clickbaixo",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;

type AdSquareSlot = {
  label: string;
  content: React.ReactNode;
};

function AdSquareCard({ label, content }: AdSquareSlot) {
  return (
    <div className="ad-square-card offer-card rounded-2xl overflow-hidden flex flex-col items-center mx-auto">
      <span className="ad-square-card-label w-full text-center text-[10px] font-bold uppercase tracking-wide py-1.5 border-b">
        {label}
      </span>
      <div className="w-full flex items-center justify-center p-2">
        {content}
      </div>
    </div>
  );
}

export default function AdGridSquares() {
  const slots: AdSquareSlot[] = [
    {
      label: "Publicidade",
      content: (
        <AdSlotAdsterra
          width={SQUARE_SIZE.width}
          height={SQUARE_SIZE.height}
          adKey={ADSTERRA_SQUARE.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA_SQUARE.key}`}
        />
      ),
    },
    {
      label: "Publicidade",
      content: (
        <AdSlot
          width={SQUARE_SIZE.width}
          height={SQUARE_SIZE.height}
          adClass={ADVERTICA_SQUARE.adClass}
          domain={ADVERTICA_SQUARE.domain}
          affQuery={ADVERTICA_SQUARE.affQuery}
          scriptSrc={ADVERTICA_SQUARE.scriptSrc}
        />
      ),
    },
    {
      label: "Comunidade Clickbaixo",
      content: (
        <a
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-group-banner relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-5 text-center"
          style={{ width: SQUARE_SIZE.width, height: SQUARE_SIZE.height, maxWidth: "100%" }}
        >
          <span className="whatsapp-group-banner-dots" aria-hidden="true" />
          <span className="whatsapp-group-banner-glow" aria-hidden="true" />
          <span className="whatsapp-group-banner-sheen" aria-hidden="true" />

          <span className="whatsapp-group-badge relative inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide">
            🔥 100% grátis
          </span>

          <span className="whatsapp-group-icon-wrap relative mt-1 flex items-center justify-center w-16 h-16 rounded-full shrink-0">
            <span className="whatsapp-group-icon-ring" aria-hidden="true" />
            <span className="whatsapp-group-icon relative flex items-center justify-center w-14 h-14 rounded-full">
              <WhatsAppIcon className="w-8 h-8 text-white" />
            </span>
          </span>

          <span className="relative flex flex-col gap-1">
            <span className="text-white font-extrabold text-lg leading-tight drop-shadow-sm">
              Entre no grupo <span className="whatsapp-group-highlight">VIP</span>
            </span>
            <span className="text-white/90 text-xs leading-snug px-1 font-medium">
              Promoções relâmpago e cupons exclusivos direto no seu WhatsApp
            </span>
          </span>

          <span className="whatsapp-group-cta relative mt-1.5 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold">
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            Entrar agora
            <span aria-hidden="true">→</span>
          </span>
        </a>
      ),
    },
    {
      label: "Publicidade",
      content: (
        <AdSlot
          width={SQUARE_SIZE.width}
          height={SQUARE_SIZE.height}
          adClass={ADVERTICA_SQUARE_2.adClass}
          domain={ADVERTICA_SQUARE_2.domain}
          affQuery={ADVERTICA_SQUARE_2.affQuery}
          scriptSrc={ADVERTICA_SQUARE_2.scriptSrc}
        />
      ),
    },
  ];

  return (
    <section
      aria-label="Publicidade"
      className="px-4 sm:px-8 pb-10 max-w-5xl mx-auto w-full"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        {slots.map((slot, i) => (
          <AdSquareCard key={i} {...slot} />
        ))}
      </div>
    </section>
  );
}
