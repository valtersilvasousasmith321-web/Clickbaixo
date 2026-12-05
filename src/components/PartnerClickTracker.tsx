"use client";

import { useEffect } from "react";

/**
 * Dispara uma contagem de clique atribuída a um parceiro (pro painel
 * /admin) assim que alguém abre o link que esse parceiro compartilhou
 * (/oferta/[id]?p=codigo). Não renderiza nada na tela.
 */
export default function PartnerClickTracker({
  partnerId,
  offerId,
}: {
  partnerId: string;
  offerId: string;
}) {
  useEffect(() => {
    fetch("/api/track/partner-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partnerId, offerId }),
      keepalive: true,
    }).catch(() => {
      // falha silenciosa — nunca deve atrapalhar a navegação de quem abriu o link
    });
  }, [partnerId, offerId]);

  return null;
}
