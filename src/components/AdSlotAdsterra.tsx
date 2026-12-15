"use client";

import { useEffect, useRef, useState } from "react";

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
  // Só monta o iframe do anúncio quando o slot está perto de entrar na
  // tela. Antes, toda instância desse componente criava seu iframe e
  // carregava o script externo da Adsterra assim que a página montava —
  // com ~12-15 slots numa página só (topo, meio do feed a cada 3
  // categorias, rodapé, vitrine de 4 quadrados), isso significava mais de
  // uma dezena de iframes e scripts de terceiros disputando a thread
  // principal logo no carregamento, a maioria deles muito abaixo da
  // dobra — é o que deixava a rolagem pesada/travando, principalmente no
  // celular. Com o IntersectionObserver, cada anúncio só entra em cena
  // (e só então baixa o script) quando o usuário está perto de rolar até
  // ele, então o trabalho fica espalhado ao longo da rolagem em vez de
  // tudo de uma vez no início.
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldLoad) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !shouldLoad) return;
    el.innerHTML = "";

    // Isola em um iframe próprio: evita que o atOptions de um slot
    // sobrescreva o de outro slot da Adsterra na mesma página.
    const iframe = document.createElement("iframe");
    iframe.style.width = `${width}px`;
    iframe.style.height = `${height}px`;
    iframe.style.maxWidth = "100%";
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
  }, [width, height, adKey, scriptSrc, shouldLoad]);

  return (
    <div className={`ad-slot ${className ?? ""}`} style={{ minHeight: height }}>
      <span className="ad-slot-label">Publicidade</span>
      <div ref={ref} style={{ width, height, maxWidth: "100%", overflow: "hidden" }} />
    </div>
  );
}
