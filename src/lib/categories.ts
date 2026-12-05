import type { Offer } from "@/lib/offers";

/**
 * Metadados de categoria compartilhados entre a página principal e o
 * filtro de busca — um único lugar pra não ter que manter duas listas
 * de categoria sincronizadas manualmente.
 */

export type CategoryKey = Offer["category"];

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  tv: "TVs",
  "monitor-projetor": "Monitores e Projetores",
  celular: "Celulares",
  notebook: "Notebooks",
  "acessorios-pc": "Acessórios de Informática",
  eletrodomestico: "Eletrodomésticos",
  beleza: "Beleza e Cuidados Pessoais",
  casa: "Casa, Cama e Banho",
  outro: "Outros Achados",
};

export const CATEGORY_CLASS: Record<CategoryKey, string> = {
  tv: "cat-tv",
  "monitor-projetor": "cat-monitor-projetor",
  celular: "cat-celular",
  notebook: "cat-notebook",
  "acessorios-pc": "cat-acessorios-pc",
  eletrodomestico: "cat-eletrodomestico",
  beleza: "cat-beleza",
  casa: "cat-casa",
  outro: "cat-outro",
};

// Texto curto por categoria — dá contexto pra quem chega pela busca (ex.:
// "melhores TVs em oferta") e ajuda o Google a entender do que cada seção
// trata, sem ficar repetitivo ou parecer spam de palavra-chave.
export const CATEGORY_DESCRIPTIONS: Record<CategoryKey, string> = {
  tv: "As melhores ofertas de TVs na Amazon e no Mercado Livre, de smart TVs básicas a modelos 4K maiores, com desconto real e entrega rápida.",
  "monitor-projetor": "Monitores e projetores em oferta na Amazon e no Mercado Livre, pra trabalho, estudo ou setup gamer, com desconto real e entrega rápida.",
  celular: "Celulares e smartphones com desconto na Amazon e no Mercado Livre — das marcas mais procuradas às opções de entrada, com garantia e entrega do parceiro.",
  notebook: "Notebooks em oferta pra estudo, trabalho ou uso do dia a dia, com os melhores preços encontrados na Amazon e no Mercado Livre.",
  "acessorios-pc": "Acessórios de informática em oferta: mouse, teclado, cabos, suportes e peças pra montar ou equipar seu computador ou notebook.",
  eletrodomestico: "Eletrodomésticos com preço baixo pra casa: da cozinha à lavanderia, tudo com entrega e garantia da Amazon ou do Mercado Livre.",
  beleza: "Aparelhos e itens de beleza e cuidados pessoais em oferta: máquinas de cortar cabelo, barbeadores, secadores e outros cuidados do dia a dia.",
  casa: "Itens de casa, cama e banho em oferta — enxoval, decoração e utilidades domésticas com os melhores preços.",
  outro: "Outros achados em oferta que valem a pena conferir: acessórios, eletrônicos e itens variados com bom desconto.",
};

export const CATEGORY_ORDER: CategoryKey[] = [
  "tv",
  "monitor-projetor",
  "celular",
  "notebook",
  "acessorios-pc",
  "eletrodomestico",
  "beleza",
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
  "monitor-projetor": "monitores-projetores",
  celular: "celular",
  notebook: "notebook",
  "acessorios-pc": "acessorios-informatica",
  eletrodomestico: "eletrodomestico",
  beleza: "beleza-cuidados-pessoais",
  casa: "casa",
  outro: "outro",
};
