"use client";

import { useEffect } from "react";

/**
 * Injeta o script do formato "Social Bar" da Adsterra — anúncio com
 * notificações/widgets flutuantes (às vezes com vídeo), diferente do
 * AdSlotAdsterra (banner comportado, preso numa caixinha fixa).
 *
 * Como a Social Bar injeta elementos soltos na página (não fica confinada
 * a uma div específica), o script roda direto no documento, sem iframe —
 * e por isso, a pedido do usuário, só é usado em lugares bem isolados do
 * site (hoje: só na coleção "Ofertas de Natal", pra testar sem arriscar a
 * aparência do resto do Clickbaixo).
 */
export default function SocialBarAd({ scriptSrc }: { scriptSrc: string }) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [scriptSrc]);

  return null;
}
