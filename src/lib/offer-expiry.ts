// Separado de offers.ts de propósito: offers.ts importa `fs`/`path` (só
// roda no servidor), mas isOfferExpired() precisa ser usado também em
// componentes client (ex.: o painel /admin, que roda no navegador) pra
// mostrar o selo "Expirada" na lista. Um arquivo sem nenhuma dependência de
// Node dá pra importar dos dois lados sem o bundler reclamar.

// Verdadeiro quando o prazo de uma promoção relâmpago já passou. Ofertas
// sem expiresAt nunca "expiram" por este critério.
export function isOfferExpired(offer: { expiresAt?: string }): boolean {
  if (!offer.expiresAt) return false;
  const expiry = new Date(offer.expiresAt).getTime();
  return Number.isFinite(expiry) && expiry <= Date.now();
}
