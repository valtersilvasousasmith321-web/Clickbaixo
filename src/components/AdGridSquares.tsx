import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import AdSlot from "@/components/AdSlot";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";

/**
 * Vitrine de 3 quadradinhos de publicidade (300x250), colocada perto do
 * rodapé, depois dos banners do Mercado Pago — a pedido do usuário.
 *
 * Diferente dos ad-slots de banner (728x90 / 320x50) espalhados pelo resto
 * do site, aqui é formato "quadrado" (medium rectangle), lado a lado em 3
 * colunas no desktop e empilhado no celular.
 *
 * Primeiro quadrado: Adsterra (reaproveita a key "midFeed" 300x250 já usada
 * no meio do feed). Segundo quadrado: código da Advertica que já existia no
 * site antes (removido em 2026-12-04 por fill rate baixo — restaurado aqui
 * a pedido do usuário, que ainda tinha o código). Terceiro quadrado fica
 * como placeholder "Espaço disponível" até surgir mais uma rede pra
 * preencher.
 */
const SQUARE_SIZE = { width: 300, height: 250 } as const;

const ADSTERRA_SQUARE = {
  key: "11cc98364254e7ad3808c8caa67068ad", // mesma key do midFeed (300x250)
} as const;

const ADVERTICA_SQUARE = {
  adClass: "g7b4452281c",
  domain: "//data527.click",
  affQuery: "/2d7ad2d5af92a38fd92e/7b4452281c/?placementName=clickbaixo",
  scriptSrc: "//data527.click/js/responsive.js",
} as const;

function AdSquarePlaceholder() {
  return (
    <div
      className="ad-slot-square-placeholder flex items-center justify-center rounded-xl border border-dashed text-center"
      style={{ width: SQUARE_SIZE.width, height: SQUARE_SIZE.height, maxWidth: "100%" }}
    >
      <span className="text-[11px] font-semibold uppercase tracking-wide opacity-50 px-3">
        Espaço disponível
      </span>
    </div>
  );
}

export default function AdGridSquares() {
  return (
    <section
      aria-label="Publicidade"
      className="px-4 sm:px-8 pb-10 max-w-5xl mx-auto w-full"
    >
      <div className="flex flex-wrap items-start justify-center gap-4">
        <AdSlotAdsterra
          width={SQUARE_SIZE.width}
          height={SQUARE_SIZE.height}
          adKey={ADSTERRA_SQUARE.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA_SQUARE.key}`}
        />
        <AdSlot
          width={SQUARE_SIZE.width}
          height={SQUARE_SIZE.height}
          adClass={ADVERTICA_SQUARE.adClass}
          domain={ADVERTICA_SQUARE.domain}
          affQuery={ADVERTICA_SQUARE.affQuery}
          scriptSrc={ADVERTICA_SQUARE.scriptSrc}
        />
        <AdSquarePlaceholder />
      </div>
    </section>
  );
}
