"use client";

import type { ThemeId } from "@/lib/themes";

/**
 * "Brinde" de boas-vindas por data sazonal: um pop-up que aparece só na
 * primeira visita de cada pessoa durante a janela daquele tema (ex: Natal),
 * destacando de um jeito especial um link/cupom que o site já divulga —
 * depois que a pessoa vê (fecha ou resgata), nunca mais aparece pra ela.
 *
 * Pra criar o brinde de uma próxima data (Ano Novo, Black Friday etc.), basta
 * adicionar uma entrada nova em GIFTS com o ThemeId correspondente — o
 * componente GiftModal (src/components/GiftModal.tsx) já cuida do resto
 * (mostrar só uma vez, por tema, por navegador).
 */
export interface SeasonalGift {
  themeId: ThemeId;
  title: string;
  description: string;
  ctaLabel: string;
  url: string;
}

export const GIFTS: Partial<Record<ThemeId, SeasonalGift>> = {
  natal: {
    themeId: "natal",
    title: "Presente de Natal 🎁",
    description:
      "Só pra quem entrou no Clickbaixo agora: desconto exclusivo de 86% na maquininha Point Pro 3 do Mercado Pago.",
    ctaLabel: "Resgatar meu presente",
    url: "https://mpago.li/1aiG8uX",
  },
};

const STORAGE_KEY = "clickbaixo:brindes-vistos";

function readSeen(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function markSeen(themeId: string): void {
  try {
    const current = readSeen();
    if (current.includes(themeId)) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, themeId]));
  } catch {
    // localStorage indisponível (modo privado, etc.) — o brinde pode
    // reaparecer na próxima visita, mas não quebra nada.
  }
}

/** O brinde ativo nunca foi visto por esse navegador? Se sim, retorna ele. */
export function getUnseenGift(themeId: ThemeId): SeasonalGift | null {
  const gift = GIFTS[themeId];
  if (!gift) return null;
  return readSeen().includes(themeId) ? null : gift;
}

export function markGiftSeen(themeId: ThemeId): void {
  markSeen(themeId);
}
