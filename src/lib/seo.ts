// Helpers de dados estruturados (JSON-LD, schema.org) reutilizados pelas
// páginas do site. Isso é "SEO invisível": não muda nada que a pessoa vê,
// mas ajuda o Google a entender preço, disponibilidade e hierarquia das
// páginas — o que pode render rich snippets (preço, selo de produto) nos
// resultados de busca.
import { Offer } from "@/lib/offers";
import { getPartnerName } from "@/lib/partner-name";

export const SITE_URL = "https://clickbaixo.com.br";

// WhatsApp (e outros crawlers de preview) não carrega og:image em .webp —
// formato comum nas fotos do Mercado Livre (mlstatic.com). Pro card do
// site webp é ótimo (menor, mais rápido), então só trocamos a URL usada
// como og:image/twitter:image pela versão convertida (ver
// src/app/api/og-image/route.ts), sem mexer na imagem exibida no card.
export function ogImageUrl(imageUrl: string): string {
  if (!imageUrl.toLowerCase().includes(".webp")) return imageUrl;
  return `${SITE_URL}/api/og-image?src=${encodeURIComponent(imageUrl)}`;
}

export function buildProductJsonLd(offer: Offer) {
  const canonicalUrl = offer.marketplaceProductId
    ? `${SITE_URL}/marketplace/produto/${offer.marketplaceProductId}`
    : `${SITE_URL}/oferta/${offer.id}`;

  const sellerName = offer.marketplaceProductId
    ? (offer.marketplaceSellerName ?? "Vendedor do marketplace")
    : offer.isOwnProduct
      ? "Clickbaixo"
      : getPartnerName(offer.affiliateUrl);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: offer.title,
    image: offer.imageUrl || undefined,
    url: canonicalUrl,
    offers: {
      "@type": "Offer",
      priceCurrency: "BRL",
      price: offer.priceNew.toFixed(2),
      availability: "https://schema.org/InStock",
      url: offer.marketplaceProductId ? canonicalUrl : offer.affiliateUrl,
      seller: {
        "@type": "Organization",
        // Produto próprio é vendido direto pelo Clickbaixo, produto de
        // marketplace é vendido pelo vendedor terceiro — o JSON-LD precisa
        // dizer isso certo em cada caso.
        name: sellerName,
      },
    },
  };
}

export function buildItemListJsonLd(offers: Offer[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: offers.slice(0, 50).map((offer, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: buildProductJsonLd(offer),
    })),
  };
}

// crumbs: do mais genérico (home) ao mais específico (página atual), cada um
// com nome e URL absoluta.
export function buildBreadcrumbJsonLd(crumbs: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}
