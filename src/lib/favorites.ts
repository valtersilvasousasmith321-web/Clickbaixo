"use client";

/**
 * Favoritos salvos no navegador do visitante (localStorage), sem precisar
 * de login nem de banco de dados — só pra ele conseguir voltar depois e
 * achar rápido o que já tinha marcado.
 */

const STORAGE_KEY = "clickbaixo:favoritos";
const CHANGE_EVENT = "clickbaixo:favoritos-changed";

function readAll(): string[] {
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

function writeAll(ids: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // localStorage indisponível (modo privado, etc.) — favoritar vira no-op
  }
}

export function isFavorite(offerId: string): boolean {
  return readAll().includes(offerId);
}

/** Alterna o favorito e devolve o novo estado (true = favoritado). */
export function toggleFavorite(offerId: string): boolean {
  const current = readAll();
  const already = current.includes(offerId);
  const next = already ? current.filter((id) => id !== offerId) : [...current, offerId];
  writeAll(next);
  return !already;
}

/** Nome do evento disparado no `window` sempre que os favoritos mudam. */
export const FAVORITES_CHANGE_EVENT = CHANGE_EVENT;
