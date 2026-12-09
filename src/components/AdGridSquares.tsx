import AdSlotAdsterra from "@/components/AdSlotAdsterra";

const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";

/**
 * Vitrine de 3 quadradinhos de publicidade (300x250), colocada perto do
 * rodapé, depois dos banners do Mercado Pago — a pedido do usuário.
 *
 * Diferente dos ad-slots de banner (728x90 / 320x50) espalhados pelo resto
 * do site, aqui é formato "quadrado" (medium rectangle), lado a lado em 3
 * colunas no desktop e empilhado no celular.
 *
 * Por enquanto só o primeiro quadrado tem um bloco da Adsterra de verdade
 * (reaproveita a key "midFeed" 300x250 já usada no meio do feed). Os outros
 * dois ficam como placeholder "Espaço disponível" até o usuário conseguir
 * mais códigos de rede de anúncio pra preencher — é só trocar o `slots`
 * abaixo por outro <AdSlotAdsterra .../> (ou outro componente de rede)
 * quando tiver o código.
 */
const SQUARE_SIZE = { width: 300, height: 250 } as const;

const SQUARE_ADS = {
  key: "11cc98364254e7ad3808c8caa67068ad", // mesma key do midFeed (300x250)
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
          adKey={SQUARE_ADS.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${SQUARE_ADS.key}`}
        />
        <AdSquarePlaceholder />
        <AdSquarePlaceholder />
      </div>
    </section>
  );
}
