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
 *
 * Problema resolvido aqui: o site não recarrega a página inteira ao
 * navegar (é um app Next.js, a navegação troca só o conteúdo), então o(s)
 * elemento(s) que a Social Bar planta direto no <body> continuavam lá
 * mesmo depois de sair da página de Natal — só remover a tag <script> não
 * apaga o que ela já tinha criado. A solução: tirar uma "foto" dos filhos
 * do <body> antes de carregar o script e, ao sair da página, remover
 * qualquer filho novo que tenha aparecido depois disso (ou seja, tudo que
 * a Social Bar plantou), além da própria tag <script>.
 */
export default function SocialBarAd({ scriptSrc }: { scriptSrc: string }) {
  useEffect(() => {
    const bodyChildrenBefore = new Set(Array.from(document.body.children));

    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    document.body.appendChild(script);
    bodyChildrenBefore.add(script);

    return () => {
      // Remove tudo que não existia no <body> antes de injetar o script
      // (inclui a própria tag <script> e qualquer widget/overlay que a
      // Social Bar tenha criado por conta própria).
      Array.from(document.body.children)
        .filter((el) => !bodyChildrenBefore.has(el))
        .forEach((el) => el.remove());
    };
  }, [scriptSrc]);

  return null;
}
