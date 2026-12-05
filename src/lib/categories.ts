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
  "ferramentas-utilidades": "Ferramentas e Utilidades",
  smartwatch: "Smartwatch e Acessórios",
  "bolsas-mochilas": "Bolsas e Mochilas",
  "bijuterias-acessorios": "Bijuterias e Acessórios",
  calcados: "Calçados",
  roupas: "Roupas",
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
  "ferramentas-utilidades": "cat-ferramentas-utilidades",
  smartwatch: "cat-smartwatch",
  "bolsas-mochilas": "cat-bolsas-mochilas",
  "bijuterias-acessorios": "cat-bijuterias-acessorios",
  calcados: "cat-calcados",
  roupas: "cat-roupas",
  casa: "cat-casa",
  outro: "cat-outro",
};

// Texto curto por categoria — dá contexto pra quem chega pela busca (ex.:
// "melhores TVs em oferta") e ajuda o Google a entender do que cada seção
// trata, sem ficar repetitivo ou parecer spam de palavra-chave.
export const CATEGORY_DESCRIPTIONS: Record<CategoryKey, string> = {
  tv: "As melhores ofertas de TVs na Amazon, no Mercado Livre, na AliExpress e no Magalu, de smart TVs básicas a modelos 4K maiores, com desconto real e entrega rápida.",
  "monitor-projetor": "Monitores e projetores em oferta na Amazon, no Mercado Livre, na AliExpress e no Magalu, pra trabalho, estudo ou setup gamer, com desconto real e entrega rápida.",
  celular: "Celulares, smartphones e acessórios com desconto na Amazon, no Mercado Livre, na AliExpress e no Magalu — das marcas mais procuradas às opções de entrada, com garantia e entrega do parceiro.",
  notebook: "Notebooks em oferta pra estudo, trabalho ou uso do dia a dia, com os melhores preços encontrados na Amazon, no Mercado Livre, na AliExpress e no Magalu.",
  "acessorios-pc": "Acessórios de informática em oferta: mouse, teclado, cabos, suportes, ferramentas e peças pra montar ou equipar seu computador ou notebook.",
  eletrodomestico: "Eletrodomésticos com preço baixo pra casa: da cozinha à lavanderia, tudo com entrega e garantia da Amazon, do Mercado Livre, da AliExpress ou do Magalu.",
  beleza: "Aparelhos e itens de beleza e cuidados pessoais em oferta: máquinas de cortar cabelo, barbeadores, secadores e outros cuidados do dia a dia.",
  "ferramentas-utilidades": "Ferramentas, lanternas e utilidades práticas pro dia a dia, pra casa, carro ou trabalho, com preço baixo.",
  smartwatch: "Pulseiras, carregadores, películas e outros acessórios pra smartwatch (Apple Watch e similares) com preço baixo.",
  "bolsas-mochilas": "Bolsas, mochilas, pochetes e necessaires pra viagem, trabalho, esporte ou uso do dia a dia, com preço baixo.",
  "bijuterias-acessorios": "Relógios, colares, brincos, anéis e outros acessórios e bijuterias com preço baixo.",
  calcados: "Chinelos, sandálias e outros calçados confortáveis pro dia a dia, com preço baixo.",
  roupas: "Roupas e peças de vestuário em oferta: moda esportiva, casual e do dia a dia, com preço baixo.",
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
  "ferramentas-utilidades",
  "smartwatch",
  "bolsas-mochilas",
  "bijuterias-acessorios",
  "calcados",
  "roupas",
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
  "ferramentas-utilidades": "ferramentas-utilidades",
  smartwatch: "smartwatch-acessorios",
  "bolsas-mochilas": "bolsas-mochilas",
  "bijuterias-acessorios": "bijuterias-acessorios",
  calcados: "calcados",
  roupas: "roupas",
  casa: "casa",
  outro: "outro",
};
