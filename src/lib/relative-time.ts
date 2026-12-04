/**
 * Tempo relativo em português, pra mostrar há quanto tempo uma oferta foi
 * cadastrada — ajuda o visitante a confiar que o preço ainda é recente.
 * Sem depender de bibliotecas externas.
 */
export function relativeTimeFromNow(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";

  const now = Date.now();
  const diffMs = Math.max(0, now - then);
  const minutes = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (minutes < 60) {
    if (minutes < 2) return "adicionado agora há pouco";
    return `adicionado há ${minutes} min`;
  }
  if (hours < 24) {
    return `adicionado há ${hours}h`;
  }
  if (days === 1) {
    return "adicionado ontem";
  }
  if (days < 30) {
    return `adicionado há ${days} dias`;
  }
  const months = Math.floor(days / 30);
  if (months < 12) {
    return `adicionado há ${months} ${months === 1 ? "mês" : "meses"}`;
  }
  const years = Math.floor(months / 12);
  return `adicionado há ${years} ${years === 1 ? "ano" : "anos"}`;
}
