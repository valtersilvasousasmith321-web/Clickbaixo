"use client";

import { useEffect } from "react";
import { activateStaffModeFromUrl, isStaffMode } from "@/lib/staff-mode";

/**
 * Dispara uma contagem de visita (pro painel /admin) assim que a página
 * carrega no navegador do visitante. Não renderiza nada na tela.
 */
export default function ViewTracker() {
  useEffect(() => {
    // Liga o "modo equipe" se a URL trouxer "?equipe=1" (link gerado no
    // painel /admin) — a partir daqui esse navegador para de contar visita
    // e clique, pra não inflar a métrica com o próprio time conferindo o
    // site. Ver src/lib/staff-mode.ts.
    activateStaffModeFromUrl();
    if (isStaffMode()) return;

    // "origem" é o parâmetro que a gente mesmo cola nos links de
    // compartilhamento (ex.: botão de compartilhar do card de oferta manda
    // pro WhatsApp com ?origem=whatsapp) — não dá pra confiar só no
    // document.referrer porque o navegador interno do WhatsApp quase nunca
    // manda essa informação pro site de destino.
    const params = new URLSearchParams(window.location.search);
    const source = params.get("origem");

    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referrer: document.referrer || null, source }),
      keepalive: true,
    }).catch(() => {
      // falha silenciosa — nunca deve atrapalhar a navegação do visitante
    });

    // Tira o "?origem=..." da barra de endereço depois de contar — assim,
    // se a pessoa compartilhar o link de novo a partir daqui, não leva o
    // rótulo errado adiante junto.
    if (source) {
      params.delete("origem");
      const query = params.toString();
      const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
      window.history.replaceState(null, "", cleanUrl);
    }
  }, []);

  return null;
}
