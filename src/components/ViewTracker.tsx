"use client";

import { useEffect } from "react";

/**
 * Dispara uma contagem de visita (pro painel /admin) assim que a página
 * carrega no navegador do visitante. Não renderiza nada na tela.
 */
export default function ViewTracker() {
  useEffect(() => {
    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referrer: document.referrer || null }),
      keepalive: true,
    }).catch(() => {
      // falha silenciosa — nunca deve atrapalhar a navegação do visitante
    });
  }, []);

  return null;
}
