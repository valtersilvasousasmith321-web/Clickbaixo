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
    iframe.style.width = `${width}px`;
    iframe.style.height = `${height}px`;
    iframe.style.maxWidth = "100%";
    iframe.style.border = "0";
    iframe.style.overflow = "hidden";
    iframe.title = "Publicidade";
    // Barreira de segurança/privacidade: sem "allow-same-origin", o
    // navegador trata o conteúdo desse iframe (o script de terceiro da
    // Adsterra) como se fosse de uma origem totalmente diferente e isolada
    // — mesmo escrevendo o HTML aqui dentro via JS. Na prática, isso
    // impede o anúncio de ler ou mexer em qualquer coisa da nossa página
    // (cookies, sessão do VIP, localStorage, o resto do DOM) e impede que
    // ele redirecione a aba inteira sozinho (sem "allow-top-navigation").
    // Só libera o mínimo pra ele funcionar: rodar o script dele e abrir
    // link em nova aba quando a pessoa clica no anúncio.
    iframe.sandbox.add(
      "allow-scripts",
      "allow-popups",
      "allow-popups-to-escape-sandbox",
      // Alguns formatos de banner abrem o link clicando na própria aba (não
      // numa aba nova) — isso só é permitido quando é resultado de um clique
      // de verdade da pessoa, nunca um redirecionamento automático sozinho.
      "allow-top-navigation-by-user-activation"
    );
    // Usa "srcdoc" (em vez de document.open/write pelo lado de fora) pra
    // entregar o conteúdo: com "sandbox" sem "allow-same-origin", o
    // documento do iframe passa a ter uma origem própria e isolada, e o
    // navegador não deixaria mais a gente (a página de fora) acessar
    // `iframe.contentWindow.document` depois de criado — exatamente o
    // comportamento que queremos (o anúncio isolado), mas que quebraria
    // o document.write antigo. "srcdoc" entrega o HTML sem precisar
    // desse acesso.
    iframe.srcdoc = `<!DOCTYPE html><html><head><style>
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
    </body></html>`;
    el.appendChild(iframe);

    return () => {
      el.innerHTML = "";
    };
  }, [width, height, adKey, scriptSrc]);

  return (
    <div className={`ad-slot ${className ?? ""}`} style={{ minHeight: height }}>
      <span className="ad-slot-label">Publicidade</span>
      <div ref={ref} style={{ width, height, maxWidth: "100%", overflow: "hidden" }} />
    </div>
  );
}
