"use client";

// "Modo equipe": deixa o Valter (ou quem mais trabalha no Clickbaixo) entrar
// no site pra conferir, corrigir, testar e compartilhar sem essas próprias
// visitas/cliques contarem nas estatísticas do painel /admin — senão o
// número de "visita" e "clique" fica inflado com gente do próprio time
// testando, e não dá pra confiar no funil de verdade (visitante real →
// clique → venda).
//
// Como liga: um link especial (?equipe=1), gerado no painel /admin, grava
// um cookie no navegador de quem abriu. Depois disso, QUALQUER página do
// site aberta NESSE MESMO navegador para de contar visita/clique — não
// precisa repetir o link toda vez. O cookie dura 1 ano; pra "desligar",
// é só apagar os cookies do site ou usar outro navegador/aba anônima.

const COOKIE_NAME = "cb_equipe";

export function isStaffMode(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((c) => c === `${COOKIE_NAME}=1`);
}

/**
 * Chamado uma vez por página carregada (ver ViewTracker). Se a URL tiver
 * "?equipe=1", grava o cookie e tira o parâmetro da barra de endereço —
 * do mesmo jeito que já fazíamos com "?origem=" pro link de compartilhar.
 */
export function activateStaffModeFromUrl(): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  if (params.get("equipe") !== "1") return;

  const oneYear = 60 * 60 * 24 * 365;
  document.cookie = `${COOKIE_NAME}=1; path=/; max-age=${oneYear}; samesite=lax`;

  params.delete("equipe");
  const query = params.toString();
  const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", cleanUrl);
}
