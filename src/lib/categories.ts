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
  "celular-usado": "Celulares Usados e Seminovos",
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
  livros: "Livros",
  suplementos: "Suplementos e Fitness",
  pet: "Pet Shop",
  "jogos-games": "Jogos e Games",
  brinquedos: "Brinquedos",
  "bike-mobilidade": "Bike e Mobilidade",
  "papelaria-arte": "Papelaria e Arte",
  "alimentos-bebidas": "Alimentos e Bebidas",
  outro: "Outros Achados",
};

export const CATEGORY_CLASS: Record<CategoryKey, string> = {
  tv: "cat-tv",
  "monitor-projetor": "cat-monitor-projetor",
  celular: "cat-celular",
  "celular-usado": "cat-celular-usado",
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
  livros: "cat-livros",
  suplementos: "cat-suplementos",
  pet: "cat-pet",
  "jogos-games": "cat-jogos-games",
  brinquedos: "cat-brinquedos",
  "bike-mobilidade": "cat-bike-mobilidade",
  "papelaria-arte": "cat-papelaria-arte",
  "alimentos-bebidas": "cat-alimentos-bebidas",
  outro: "cat-outro",
};

// Mesmas cores de src/app/globals.css (.cat-*) — duplicadas aqui porque o
// catálogo em PDF (src/lib/catalog-pdf.tsx) é montado com @react-pdf/renderer,
// que não lê CSS/variáveis do navegador, só valores de estilo em JS.
export const CATEGORY_COLORS: Record<CategoryKey, string> = {
  tv: "#1c6ef5",
  "monitor-projetor": "#06b6d4",
  celular: "#9f43f6",
  "celular-usado": "#0d9488",
  notebook: "#048096",
  "acessorios-pc": "#64748b",
  eletrodomestico: "#c35305",
  beleza: "#c026d3",
  "ferramentas-utilidades": "#4d7c0f",
  smartwatch: "#4338ca",
  "bolsas-mochilas": "#92400e",
  "bijuterias-acessorios": "#ca8a04",
  calcados: "#065f46",
  roupas: "#be123c",
  casa: "#e1177b",
  livros: "#78350f",
  suplementos: "#15803d",
  pet: "#b45309",
  "jogos-games": "#6d28d9",
  brinquedos: "#eab308",
  "bike-mobilidade": "#0ea5e9",
  "papelaria-arte": "#0f766e",
  "alimentos-bebidas": "#b91c1c",
  outro: "#0e8377",
};

// Regras de corte entre categorias parecidas (guia interno de cadastro —
// não aparece pro cliente). Produto que se encaixaria em mais de uma
// categoria aqui embaixo segue a regra mais específica:
// - tv: só o aparelho de televisão em si (Smart TV, 4K etc.). Monitor,
//   projetor ou suporte/controle de TV NÃO entram aqui, mesmo vindo junto
//   num anúncio de TV — vão pra "monitor-projetor" ou "acessorios-pc".
// - monitor-projetor: só monitor de PC e projetor como aparelho. Uma TV
//   usada como monitor continua sendo "tv".
// - celular: só o aparelho celular/smartphone em si (novo). Qualquer
//   acessório — capinha, película, tripé/bastão de selfie, suporte de
//   celular (carro, bike, mesa), cabo ou carregador — vai pra
//   "acessorios-pc", mesmo quando é feito especificamente pra celular.
// - celular-usado: celular/smartphone usado, seminovo ou recondicionado
//   (ex. programa de troca/trade-in). Acessório de celular usado ainda
//   vai pra "acessorios-pc", não pra "celular-usado".
// - notebook: só o notebook/laptop como aparelho. Mochila, cooler, mouse ou
//   qualquer acessório de notebook vai pra "acessorios-pc".
// - acessorios-pc: mouse, teclado, cabo/carregador genérico, hub USB,
//   webcam, headset, ferramenta de montagem e qualquer peça/acessório de
//   informática que não tenha categoria própria mais específica.
//
// Texto curto por categoria — dá contexto pra quem chega pela busca (ex.:
// "melhores TVs em oferta") e ajuda o Google a entender do que cada seção
// trata, sem ficar repetitivo ou parecer spam de palavra-chave.
export const CATEGORY_DESCRIPTIONS: Record<CategoryKey, string> = {
  tv: "As melhores ofertas de TVs na Amazon, no Mercado Livre, na AliExpress e no Magalu, de smart TVs básicas a modelos 4K maiores, com desconto real e entrega rápida.",
  "monitor-projetor": "Monitores e projetores em oferta na Amazon, no Mercado Livre, na AliExpress e no Magalu, pra trabalho, estudo ou setup gamer, com desconto real e entrega rápida.",
  celular: "Celulares e smartphones novos com desconto na Amazon, no Mercado Livre, na AliExpress e no Magalu — das marcas mais procuradas às opções de entrada, com garantia e entrega do parceiro.",
  "celular-usado": "Celulares usados e seminovos, recondicionados e testados por parceiros especialistas em troca (programa de trade-in) do Magalu — preço bem mais baixo, com garantia e procedência.",
  notebook: "Notebooks em oferta pra estudo, trabalho ou uso do dia a dia, com os melhores preços encontrados na Amazon, no Mercado Livre, na AliExpress e no Magalu.",
  "acessorios-pc": "Acessórios de informática em oferta: mouse, teclado, cabos, carregadores, hubs, suportes, ferramentas e peças pra montar ou equipar seu computador, notebook ou celular.",
  eletrodomestico: "Eletrodomésticos com preço baixo pra casa: da cozinha à lavanderia, tudo com entrega e garantia da Amazon, do Mercado Livre, da AliExpress ou do Magalu.",
  beleza: "Aparelhos e itens de beleza e cuidados pessoais em oferta: máquinas de cortar cabelo, barbeadores, secadores e outros cuidados do dia a dia.",
  "ferramentas-utilidades": "Ferramentas, lanternas e utilidades práticas pro dia a dia, pra casa, carro ou trabalho, com preço baixo.",
  smartwatch: "Pulseiras, carregadores, películas e outros acessórios pra smartwatch (Apple Watch e similares) com preço baixo.",
  "bolsas-mochilas": "Bolsas, mochilas, pochetes e necessaires pra viagem, trabalho, esporte ou uso do dia a dia, com preço baixo.",
  "bijuterias-acessorios": "Relógios, colares, brincos, anéis e outros acessórios e bijuterias com preço baixo.",
  calcados: "Chinelos, sandálias e outros calçados confortáveis pro dia a dia, com preço baixo.",
  roupas: "Roupas e peças de vestuário em oferta: moda esportiva, casual e do dia a dia, com preço baixo.",
  casa: "Itens de casa, cama e banho em oferta — enxoval, decoração e utilidades domésticas com os melhores preços.",
  livros: "Livros com preço baixo na Amazon, no Mercado Livre, na AliExpress, no Magalu e na Shopee — romance, autoajuda, infantil e muito mais.",
  suplementos: "Suplementos, whey, creatina e itens de fitness com preço baixo na Amazon, no Mercado Livre, na AliExpress, no Magalu e na Shopee.",
  pet: "Produtos pet em oferta: ração, antipulgas e carrapatos, vermífugos e outros cuidados pra cães e gatos, com preço baixo na Amazon, no Mercado Livre, na AliExpress, no Magalu e na Shopee.",
  "jogos-games": "Videogames, consoles e jogos de tabuleiro em oferta, com preço baixo na Amazon, no Mercado Livre, na AliExpress, no Magalu e na Shopee.",
  brinquedos: "Brinquedos em oferta pra todas as idades — de carrinho de controle remoto a boneca e jogo de montar — com preço baixo.",
  "bike-mobilidade": "Bicicletas, bikes elétricas, hoverboards e patinetes em oferta, com preço baixo.",
  "papelaria-arte": "Material escolar, canetas, lápis, estojos e itens de papelaria e artesanato com preço baixo.",
  "alimentos-bebidas": "Alimentos e bebidas em oferta — do café ao energético — com preço baixo.",
  outro: "Outros achados em oferta que valem a pena conferir: acessórios, eletrônicos e itens variados com bom desconto.",
};

export const CATEGORY_ORDER: CategoryKey[] = [
  "tv",
  "monitor-projetor",
  "celular",
  "celular-usado",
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
  "livros",
  "suplementos",
  "pet",
  "jogos-games",
  "brinquedos",
  "bike-mobilidade",
  "papelaria-arte",
  "alimentos-bebidas",
  "outro",
];

