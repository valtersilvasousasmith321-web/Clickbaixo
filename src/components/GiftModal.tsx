"use client";

import { useEffect, useState } from "react";
import { getUnseenGift, markGiftClaimed, markGiftDismissed, type SeasonalGift } from "@/lib/gifts";
import type { ThemeId } from "@/lib/themes";
import { GiftIcon } from "@/components/icons";

// Distância rolada (em px) a partir da qual o brinde pode aparecer — não
// mostra assim que a página abre, só depois que a pessoa rola um pouco
// pra baixo e já está vendo as ofertas.
const SCROLL_THRESHOLD_PX = 280;

/**
 * Pop-up de "brinde" de boas-vindas — aparece na primeira visita de cada
 * pessoa durante a janela de um tema sazonal com brinde configurado (ver
 * src/lib/gifts.ts), só depois que ela rola a página um pouco (não assim
 * que abre). Se a pessoa resgatar, nunca mais aparece; se só fechar/
 * ignorar, volta a aparecer de novo depois de 3 dias (ver RESHOW_AFTER_MS
 * em src/lib/gifts.ts), até ela resgatar.
 */
export default function GiftModal({ themeId }: { themeId: ThemeId }) {
  const [gift, setGift] = useState<SeasonalGift | null>(null);

  useEffect(() => {
    let triggered = false;
    // setState só dentro do callback do timer/evento (nunca direto no corpo
    // do efeito) — dispara uma única vez, assim que passa do limite de
    // rolagem definido em SCROLL_THRESHOLD_PX.
    function check() {
      if (triggered || window.scrollY <= SCROLL_THRESHOLD_PX) return;
      triggered = true;
      window.removeEventListener("scroll", check);
      setGift(getUnseenGift(themeId));
    }

    // Confere uma vez assim que monta (via timeout, não síncrono no efeito),
    // pro caso de a página já abrir rolada (ex: volta de outra página com a
    // posição restaurada pelo navegador) — sem isso, só dispararia num
    // scroll novo.
    const timer = setTimeout(check, 0);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", check);
    };
  }, [themeId]);

  if (!gift) return null;

  function handleClose() {
    if (gift) markGiftDismissed(gift.themeId);
    setGift(null);
  }

  function handleClaim(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!gift) return;
    // Segura a navegação do link, grava "resgatado" primeiro (garantido
    // completo antes de qualquer outra coisa acontecer) e só então abre o
    // link numa aba nova — evita qualquer chance de o navegador começar a
    // abrir a aba antes da gravação no localStorage terminar.
    e.preventDefault();
    markGiftClaimed(gift.themeId);
    setGift(null);
    window.open(gift.url, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      onClick={handleClose}
    >
      <div
        className="gift-modal-pop relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
        style={{ border: "2px solid var(--theme-primary)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 text-[#16181b]/40 hover:text-[#16181b] text-lg font-bold leading-none"
        >
          ✕
        </button>

        <div
          className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full"
          style={{ background: "var(--theme-primary)" }}
        >
          <GiftIcon className="h-7 w-7 text-white" />
        </div>

        <h2 id="gift-modal-title" className="text-lg font-extrabold text-[#16181b]">
          {gift.title}
        </h2>
        <p className="mt-2 text-sm text-[#16181b]/70">{gift.description}</p>

        <a
          href={gift.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClaim}
          className="mt-5 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-bold text-white"
          style={{ background: "var(--theme-primary)" }}
        >
          {gift.ctaLabel}
        </a>
        <button
          type="button"
          onClick={handleClose}
          className="mt-3 text-xs text-[#16181b]/50 hover:text-[#16181b]/70 underline"
        >
          Agora não
        </button>
      </div>
    </div>
  );
}
