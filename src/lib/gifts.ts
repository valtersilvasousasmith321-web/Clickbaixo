"use client";

import type { ThemeId } from "@/lib/themes";

/**
 * "Brinde" de boas-vindas por data sazonal: um pop-up que aparece na
 * primeira visita de cada pessoa durante a janela daquele tema (ex: Natal),
 * destacando de um jeito especial um link/cupom que o site já divulga.
 *
 * - Se a pessoa resgatar (clicar no botão principal), nunca mais aparece.
 * - Se ela só fechar/ignorar, volta a aparecer de novo depois de
 *   RESHOW_AFTER_MS (3 dias) — e assim por diante, até ela resgatar.
 *
 * Pra criar o brinde de uma próxima data (Ano Novo, Black Friday etc.), basta
 * adicionar uma entrada nova em GIFTS com o ThemeId correspondente — o
 * componente GiftModal (src/components/GiftModal.tsx) já cuida do resto.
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
const RESHOW_AFTER_MS = 3 * 24 * 60 * 60 * 1000; // 3 dias

type GiftState = {
  // timestamp (Date.now()) da última vez que o pop-up foi fechado/ignorado
  lastDismissedAt?: number;
  // true = já resgatou, nunca mais mostra esse brinde
  claimed?: boolean;
};

type GiftStateStore = Partial<Record<string, GiftState>>;

function readStore(): GiftStateStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store: GiftStateStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // localStorage indisponível (modo privado, etc.) — o brinde pode
    // reaparecer mais vezes do que o previsto, mas não quebra nada.
  }
}

/**
 * O brinde ativo deve aparecer agora pra esse navegador? (nunca resgatado,
 * e ou nunca visto, ou visto há mais de 3 dias)
 */
export function getUnseenGift(themeId: ThemeId): SeasonalGift | null {
  const gift = GIFTS[themeId];
  if (!gift) return null;

  const state = readStore()[themeId];
  if (state?.claimed) return null;
  if (state?.lastDismissedAt && Date.now() - state.lastDismissedAt < RESHOW_AFTER_MS) {
    return null;
  }
  return gift;
}

/** Pessoa fechou/ignorou sem resgatar — volta a aparecer daqui 3 dias. */
export function markGiftDismissed(themeId: ThemeId): void {
  const store = readStore();
  store[themeId] = { ...store[themeId], lastDismissedAt: Date.now() };
  writeStore(store);
}

/** Pessoa resgatou — nunca mais aparece esse brinde pra ela. */
export function markGiftClaimed(themeId: ThemeId): void {
  const store = readStore();
  store[themeId] = { ...store[themeId], claimed: true };
  writeStore(store);
}
