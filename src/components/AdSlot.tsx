"use client";

import { useEffect, useRef } from "react";

export interface AdSlotProps {
  /** Largura do banner em px (ex: 728). Use 0 para uma tag "responsiva" da Advertica (ela mesma ajusta o tamanho). */
  width: number;
  /** Altura do banner em px (ex: 90). Use 0 junto com width 0 para o modo responsivo. */
  height: number;
  /** Classe gerada pela rede de anúncios (ex: "yefb7afed5c") */
  adClass: string;
  /** Domínio de rastreamento (ex: "//data527.click") */
  domain: string;
  /** Query de afiliado gerada pela rede (data-affquery) */
  affQuery: string;
  /** Caminho do script responsivo (ex: "//data527.click/js/responsive.js") */
  scriptSrc: string;
  className?: string;
}

/**
 * Renderiza um slot de anúncio de rede de terceiros (Advertica e afins).
 * O <ins> + <script> precisam ser criados via DOM (não via dangerouslySetInnerHTML),
 * porque navegadores não executam <script> inserido assim.
 */
export default function AdSlot({
  width,
  height,
  adClass,
  domain,
  affQuery,
  scriptSrc,
  className,
}: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Tag "responsiva" da Advertica: ela mesma define o tamanho em tempo
  // real via script, então não forçamos width/height fixos em px.
  const isResponsive = width === 0 && height === 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";

    const ins = document.createElement("ins");
    ins.style.width = isResponsive ? "100%" : `${width}px`;
    ins.style.height = isResponsive ? "auto" : `${height}px`;
    ins.style.maxWidth = "100%";
    ins.style.overflow = "hidden";
    ins.style.display = "block";
    ins.setAttribute("data-width", String(width));
    ins.setAttribute("data-height", String(height));
    ins.className = adClass;
    ins.setAttribute("data-domain", domain);
    ins.setAttribute("data-affquery", affQuery);
    el.appendChild(ins);

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    el.appendChild(script);

    return () => {
      el.innerHTML = "";
    };
  }, [width, height, adClass, domain, affQuery, scriptSrc, isResponsive]);

  return (
    <div
      className={`ad-slot ${className ?? ""}`}
      style={
        isResponsive
          ? { width: "100%", minHeight: 50 }
          : { minHeight: height }
      }
    >
      <span className="ad-slot-label">Publicidade</span>
      <div
        ref={ref}
        style={
          isResponsive
            ? { width: "100%", minHeight: 50, maxWidth: "100%", overflow: "hidden" }
            : { width, height, maxWidth: "100%", overflow: "hidden" }
        }
      />
    </div>
  );
}
