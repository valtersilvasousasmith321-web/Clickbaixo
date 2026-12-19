// Helpers de dados estruturados (JSON-LD, schema.org) reutilizados pelas
// páginas do site. Isso é "SEO invisível": não muda nada que a pessoa vê,
// mas ajuda o Google a entender preço, disponibilidade e hierarquia das
// páginas — o que pode render rich snippets (preço, selo de produto) nos
// resultados de busca.
import { Offer } from "@/lib/offers";
import { getPartnerName } from "@/lib/partner-name";

export const SITE_URL = "https://clickbaixo.com.br";

// Domínios de CDN de parceiro que a gente confia pra buscar e converter
// imagem (mesma lista usada pelo componente Image em next.config.ts) —
// compartilhada com src/app/api/og-image/route.ts pra nunca ficar
// dessincronizada.
export const OG_IMAGE_ALLOWED_HOSTNAME_SUFFIXES = [
  "m.media-amazon.com",
  "mlstatic.com",
  "ae-pic-a1.aliexpress-media.com",
  "mlcdn.com.br",
  "susercontent.com",
];

export function isOgImageAllowedHostname(hostname: string): boolean {
  return OG_IMAGE_ALLOWED_HOSTNAME_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`)
  );
}

// WhatsApp (e outros crawlers de preview) não carrega og:image em .webp —
// formato comum nas fotos do Mercado Livre (mlstatic.com). Mas o problema
// não é só URLs com ".webp" na extensão: a CDN da Amazon, por exemplo,
// negocia o formato pelo header Accept e pode devolver AVIF/WebP mesmo
// pra uma URL terminada em ".jpg" — o crawler do WhatsApp às vezes cai
// nessa e a prévia da oferta fica sem foto, de forma imprevisível (parece
// "aleatório" porque depende de qual formato a CDN decidiu mandar
// naquele momento). Por isso, pra og:image/twitter:image (nunca pro card
// do site, onde webp/avif é ótimo: menor e mais rápido), a gente sempre
// busca e converte pra JPEG — garantindo que toda prévia funcione, não só
// as que por acaso vieram em webp.
export function ogImageUrl(imageUrl: string): string {
  let hostname: string;
  try {
    hostname = new URL(imageUrl).hostname;
  } catch {
    return imageUrl;
  }
  if (!isOgImageAllowedHostname(hostname)) return imageUrl;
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
      // Google recomenda esse campo pro rich snippet de preço aparecer sem
      // aviso no Rich Results Test. Preço de afiliado pode mudar a qualquer
      // momento (não controlamos isso), então usamos uma janela curta e
      // realista (30 dias a partir de quando a página é gerada) em vez de
      // prometer uma validade que não dá pra garantir.
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10),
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

// FAQPage — usado nas páginas de horóscopo. Ajuda o Google a mostrar a
// pergunta e resposta direto no resultado de busca (rich snippet) e a
// aparecer em "As pessoas também perguntam", o que traz clique mesmo sem
// a pessoa abrir o site.
export function buildFaqJsonLd(qas: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qas.map((qa) => ({
      "@type": "Question",
      name: qa.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: qa.answer,
      },
    })),
  };
}
