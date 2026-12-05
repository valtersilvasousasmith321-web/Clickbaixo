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
];

export function getCollectionInfo(slug: string): CollectionInfo | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}
