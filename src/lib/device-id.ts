"use client";

// Gera (ou reaproveita) um ID anônimo e aleatório por navegador, guardado no
// localStorage. Não é nome, e-mail nem nada pessoal — só serve pra ligar
// "esse aparelho clicou em notebook 5 vezes" sem precisar saber quem é a
// pessoa. Usado pra personalizar as notificações push por interesse.

const STORAGE_KEY = "clickbaixo:deviceId";

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";

  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;

    const fresh =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    window.localStorage.setItem(STORAGE_KEY, fresh);
    return fresh;
  } catch {
    // localStorage bloqueado (modo privado, etc.) — segue sem persistir.
    return `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
