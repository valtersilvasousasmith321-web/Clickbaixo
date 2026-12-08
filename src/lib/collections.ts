// Coleções temáticas (por ocasião, não por categoria) — ex.: "Black Friday",
// "Ofertas de Natal". Uma oferta entra numa coleção marcando a tag
// correspondente no campo `tags` (ver src/lib/offers.ts), pelo painel /admin.
//
// Pra lançar uma coleção nova (ex.: Dia das Mães), basta adicionar uma
// entrada aqui com um slug novo — a página /colecao/[slug] e o sitemap já
// pegam automaticamente, sem precisar mexer em mais nada.

export interface CollectionInfo {
  slug: string;
  label: string;
  description: string;
}

export const COLLECTIONS: CollectionInfo[] = [
  {
    slug: "black-friday",
    label: "Black Friday",
    description:
      "As melhores ofertas de Black Friday do Clickbaixo, separadas numa página só — direto da Amazon, do Mercado Livre, da AliExpress e do Magalu, com desconto de verdade.",
  },
  {
    slug: "natal",
    label: "Ofertas de Natal",
    description:
      "Ideias de presente de Natal com preço baixo de verdade, selecionadas entre as ofertas do Clickbaixo.",
  },
  {
    slug: "dia-das-criancas",
    label: "Dia das Crianças",
    description: "Brinquedos e produtos infantis em oferta pro Dia das Crianças, selecionados do catálogo Clickbaixo.",
  },
  {
    slug: "12-12",
    label: "Ofertas do 12.12",
    description:
      "As melhores ofertas da data 12.12 no Clickbaixo — descontos selecionados na Amazon, no Mercado Livre, na AliExpress, no Magalu e na Shopee.",
  },
  {
    slug: "11-11",
    label: "Dia do Solteiro (11.11)",
    description:
      "Ofertas da data 11.11, o Dia do Solteiro — descontos selecionados do catálogo Clickbaixo, com destaque pra AliExpress.",
  },
];

export function getCollectionInfo(slug: string): CollectionInfo | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}
