import AdSlotAdsterra from "@/components/AdSlotAdsterra";

// Posições de anúncio reaproveitadas pelas 3 visões do horóscopo (dia,
// semana, mês) — extraído num lugar só pra não duplicar o mesmo bloco em
// cada arquivo de página.
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
export const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  square: { key: "11cc98364254e7ad3808c8caa67068ad", width: 300, height: 250 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

export function TopBannerAd() {
  return (
    <>
      <div className="hidden sm:flex justify-center pt-4">
        <AdSlotAdsterra
          width={ADSTERRA.topDesktop.width}
          height={ADSTERRA.topDesktop.height}
          adKey={ADSTERRA.topDesktop.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
        />
      </div>
      <div className="sm:hidden flex justify-center pt-3">
        <AdSlotAdsterra
          width={ADSTERRA.topMobile.width}
          height={ADSTERRA.topMobile.height}
          adKey={ADSTERRA.topMobile.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
        />
      </div>
    </>
  );
}

export function BottomBannerAd() {
  return (
    <>
      <div className="hidden sm:block">
        <AdSlotAdsterra
          width={ADSTERRA.bottomDesktop.width}
          height={ADSTERRA.bottomDesktop.height}
          adKey={ADSTERRA.bottomDesktop.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
        />
      </div>
      <div className="sm:hidden">
        <AdSlotAdsterra
          width={ADSTERRA.bottomMobile.width}
          height={ADSTERRA.bottomMobile.height}
          adKey={ADSTERRA.bottomMobile.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
        />
      </div>
    </>
  );
}

// Coluna de anúncio fixa do lado do texto, só em telas grandes (lg+) — é
// espaço que, antes, ficava vazio (sobrando ao lado de um texto estreito)
// e agora rende impressão de anúncio o tempo todo que a pessoa fica lendo,
// sem brigar com o conteúdo.
export function SidebarAd() {
  return (
    <div className="hidden lg:flex flex-col gap-4 w-[300px] shrink-0">
      <div className="sticky top-24 flex flex-col gap-4">
        <AdSlotAdsterra
          width={ADSTERRA.square.width}
          height={ADSTERRA.square.height}
          adKey={ADSTERRA.square.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.square.key}`}
        />
        <AdSlotAdsterra
          width={ADSTERRA.square.width}
          height={ADSTERRA.square.height}
          adKey={ADSTERRA.square.key}
          scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.square.key}`}
        />
      </div>
    </div>
  );
}

// Anúncio que entra NO MEIO do texto (visível em qualquer tamanho de
// tela) — some no lg+ pra não duplicar com a coluna fixa do lado.
export function InContentAd() {
  return (
    <div className="my-7 flex justify-center lg:hidden">
      <AdSlotAdsterra
        width={ADSTERRA.square.width}
        height={ADSTERRA.square.height}
        adKey={ADSTERRA.square.key}
        scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.square.key}`}
      />
    </div>
  );
}
