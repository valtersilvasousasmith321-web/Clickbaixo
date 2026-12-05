import type { Offer } from "@/lib/offers";

/**
 * Metadados de categoria compartilhados entre a página principal e o
 * filtro de busca — um único lugar pra não ter que manter duas listas
 * de categoria sincronizadas manualmente.
 */

export type CategoryKey = Offer["category"];

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  tv: "TVs",
  celular: "Celulares",
  notebook: "Notebooks",
  eletrodomestico: "Eletrodomésticos",
  casa: "Casa, Cama e Banho",
  outro: "Outros Achados",
};

export const CATEGORY_CLASS: Record<CategoryKey, string> = {
  tv: "cat-tv",
  celular: "cat-celular",
  notebook: "cat-notebook",
  eletrodomestico: "cat-eletrodomestico",
  casa: "cat-casa",
  outro: "cat-outro",
};

// Texto curto por categoria — dá contexto pra quem chega pela busca (ex.:
// "melhores TVs em oferta") e ajuda o Google a entender do que cada seção
// trata, sem ficar repetitivo ou parecer spam de palavra-chave.
export const CATEGORY_DESCRIPTIONS: Record<CategoryKey, string> = {
  tv: "As melhores ofertas de TVs na Amazon e no Mercado Livre, de smart TVs básicas a modelos 4K maiores, com desconto real e entrega rápida.",
  celular: "Celulares e smartphones com desconto na Amazon e no Mercado Livre — das marcas mais procuradas às opções de entrada, com garantia e entrega do parceiro.",
  notebook: "Notebooks em oferta pra estudo, trabalho ou uso do dia a dia, com os melhores preços encontrados na Amazon e no Mercado Livre.",
  eletrodomestico: "Eletrodomésticos com preço baixo pra casa: da cozinha à lavanderia, tudo com entrega e garantia da Amazon ou do Mercado Livre.",
  casa: "Itens de casa, cama e banho em oferta — enxoval, decoração e utilidades domésticas com os melhores preços.",
  outro: "Outros achados em oferta que valem a pena conferir: acessórios, eletrônicos e itens variados com bom desconto.",
};

export const CATEGORY_ORDER: CategoryKey[] = [
  "tv",
  "celular",
  "notebook",
  "eletrodomestico",
  "casa",
  "outro",
];

// Slug da URL de cada categoria (/categoria/<slug>) — separado da chave
// interna porque "eletrodomestico" e "outro" ficam mais legíveis na URL
// com esses nomes mesmo (sem acento, já são iguais à chave aqui, mas fica
// num só lugar caso precise mudar depois sem afetar o campo `category`
// salvo nas ofertas).
export const CATEGORY_SLUGS: Record<CategoryKey, string> = {
  tv: "tv",
  celular: "celular",
  notebook: "notebook",
  eletrodomestico: "eletrodomestico",
  casa: "casa",
  outro: "outro",
};
