"use client";

import { useEffect, useState } from "react";
import { getUnseenGift, markGiftClaimed, markGiftDismissed, type SeasonalGift } from "@/lib/gifts";
import type { ThemeId } from "@/lib/themes";
import { GiftIcon } from "@/components/icons";

/**
 * Pop-up de "brinde" de boas-vindas — aparece na primeira visita de cada
 * pessoa durante a janela de um tema sazonal com brinde configurado (ver
 * src/lib/gifts.ts), com um pequeno atraso pra não assustar assim que a
 * página abre. Se a pessoa resgatar, nunca mais aparece; se só fechar/
 * ignorar, volta a aparecer de novo depois de 3 dias (ver RESHOW_AFTER_MS
 * em src/lib/gifts.ts), até ela resgatar.
 */
export default function GiftModal({ themeId }: { themeId: ThemeId }) {
  const [gift, setGift] = useState<SeasonalGift | null>(null);

  useEffect(() => {
    // setState só dentro do callback do timer (não direto no corpo do
    // efeito), e o atraso também serve pra não competir com o carregamento
    // inicial da página.
    const timer = setTimeout(() => {
      setGift(getUnseenGift(themeId));
    }, 1200);
    return () => clearTimeout(timer);
  }, [themeId]);

  if (!gift) return null;

  function handleClose() {
    if (gift) markGiftDismissed(gift.themeId);
    setGift(null);
  }

  function handleClaim() {
    if (gift) markGiftClaimed(gift.themeId);
    setGift(null);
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
