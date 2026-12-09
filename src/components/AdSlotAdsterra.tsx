"use client";

import { useEffect, useRef } from "react";

export interface AdSlotAdsterraProps {
  /** Largura do banner em px (ex: 728) */
  width: number;
  /** Altura do banner em px (ex: 90) */
  height: number;
  /**
   * Chave única do bloco de anúncio, gerada pelo painel da Adsterra
   * ao criar a tag de banner (ex: "a1b2c3d4e5f6...").
   */
  adKey: string;
  /**
   * URL completa do script "invoke" mostrado no painel da Adsterra para
   * este bloco (o domínio e o caminho variam por conta/bloco — por isso
   * não é montado a partir da key, é copiado exatamente do painel).
   */
  scriptSrc: string;
  className?: string;
}

/**
 * Renderiza um slot de anúncio da Adsterra (formato "Banner").
 * A Adsterra exige um objeto global `atOptions` configurado antes de
 * carregar o script de invocação — por isso criamos os dois <script>
 * via DOM, isolados dentro de um iframe, para não vazar `atOptions`
 * entre múltiplos slots da mesma página (cada slot teria uma key diferente).
 */
export default function AdSlotAdsterra({
  width,
  height,
  adKey,
  scriptSrc,
  className,
}: AdSlotAdsterraProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";

    // Isola em um iframe próprio: evita que o atOptions de um slot
    // sobrescreva o de outro slot da Adsterra na mesma página.
    const iframe = document.createElement("iframe");
    // Largura em 100% + max-width em px (não o contrário) — assim o
    // iframe NUNCA fica mais largo que o espaço real disponível, mesmo
    // em telas estreitas onde "max-width: 100%" sozinho (resolvido
    // contra um ancestral com largura "auto"/shrink-to-fit, como o
    // header do hero) podia passar alguns pixels do que cabia e
    // empurrar a página inteira pros lados no celular.
    iframe.style.width = "100%";
    iframe.style.maxWidth = `${width}px`;
    iframe.style.height = `${height}px`;
    iframe.style.border = "0";
    iframe.style.overflow = "hidden";
    iframe.title = "Publicidade";
    el.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`<!DOCTYPE html><html><head><style>
      html,body{margin:0;padding:0;overflow:hidden;background:transparent;}
    </style></head><body>
      <script type="text/javascript">
        atOptions = {
          'key': ${JSON.stringify(adKey)},
          'format': 'iframe',
          'height': ${height},
          'width': ${width},
          'params': {}
        };
      </script>
      <script data-cfasync="false" type="text/javascript" src=${JSON.stringify(scriptSrc)}></script>
    </body></html>`);
    doc.close();

    return () => {
      el.innerHTML = "";
    };
  }, [width, height, adKey, scriptSrc]);

  return (
    <div className={`ad-slot ${className ?? ""}`} style={{ minHeight: height }}>
      <span className="ad-slot-label">Publicidade</span>
      <div ref={ref} style={{ width: "100%", maxWidth: width, height, overflow: "hidden" }} />
    </div>
  );
}
