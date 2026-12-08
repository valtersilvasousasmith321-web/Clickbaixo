import type { Offer } from "@/lib/offers";
import type { CategoryKey } from "@/lib/categories";

// Guias de compra: páginas de conteúdo evergreen (não sazonais, ao
// contrário de collections.ts) pensadas pra trazer gente do Google
// pesquisando algo tipo "melhor celular barato" — texto próprio + os
// produtos do catálogo que encaixam no critério do guia. Diferente das
// coleções (que dependem de marcar a tag manualmente em cada oferta), o
// guia é 100% automático: filtra por categoria + teto de preço, então um
// produto novo cadastrado que encaixa já aparece sozinho, sem precisar
// mexer em nada aqui.
//
// Pra lançar um guia novo, basta adicionar uma entrada no array abaixo —
// a página /guia/[slug] e o sitemap já pegam automaticamente.
export interface GuideInfo {
  slug: string;
  title: string; // título da página e do card (ex.: na home/rodapé)
  metaDescription: string;
  intro: string; // texto de abertura da página — conteúdo próprio, não só lista de produto
  category: CategoryKey;
  maxPrice: number;
}

export const GUIDES: GuideInfo[] = [
  {
    slug: "celulares-ate-1000",
    title: "Melhores Celulares por Menos de R$ 1.000",
    metaDescription:
      "Celulares com bom custo-benefício por até R$ 1.000, selecionados entre as ofertas do Clickbaixo na Amazon, no Mercado Livre, na AliExpress, no Magalu e na Shopee.",
    intro:
      "Separamos os celulares mais em conta do catálogo do Clickbaixo, todos por até R$ 1.000. A lista é atualizada sozinha conforme chegam ofertas novas — então vale voltar aqui de vez em quando antes de fechar compra em outro lugar.",
    category: "celular",
    maxPrice: 1000,
  },
  {
    slug: "notebooks-ate-3000",
    title: "Melhores Notebooks por Menos de R$ 3.000",
    metaDescription:
      "Notebooks selecionados por até R$ 3.000, para estudo, trabalho e uso do dia a dia, entre as ofertas do Clickbaixo.",
    intro:
      "Pra quem procura um notebook sem gastar uma fortuna, juntamos aqui as opções do catálogo até R$ 3.000 — da configuração mais simples pra tarefas do dia a dia até modelos um pouco mais robustos.",
    category: "notebook",
    maxPrice: 3000,
  },
  {
    slug: "eletrodomesticos-ate-500",
    title: "Eletrodomésticos em Oferta por Menos de R$ 500",
    metaDescription:
      "Eletrodomésticos com desconto por até R$ 500 — airfryer, liquidificador, ferro de passar e outros itens de casa, selecionados pelo Clickbaixo.",
    intro:
      "Eletrodomésticos do dia a dia por até R$ 500, selecionados entre as ofertas do Clickbaixo — bom ponto de partida pra quem está organizando a casa ou renovando algum aparelho sem gastar muito.",
    category: "eletrodomestico",
    maxPrice: 500,
  },
  {
    slug: "acessorios-pc-ate-50",
    title: "Acessórios de Informática por Menos de R$ 50",
    metaDescription:
      "Acessórios de informática e eletrônicos baratos, por até R$ 50 — mouse, cabo, suporte, fone e outros itens úteis selecionados pelo Clickbaixo.",
    intro:
      "Itens pequenos que fazem diferença no dia a dia — mouse, cabo, suporte, fone e outros acessórios — todos por até R$ 50 entre as ofertas do Clickbaixo.",
    category: "acessorios-pc",
    maxPrice: 50,
  },
  {
    slug: "casa-ate-100",
    title: "Achados para Casa por Menos de R$ 100",
    metaDescription:
      "Itens de casa, cama e banho por até R$ 100 — organização, decoração e utilidades domésticas selecionadas pelo Clickbaixo.",
    intro:
      "Pequenos achados pra casa — organização, decoração, cama e banho — todos por até R$ 100, selecionados entre as ofertas do Clickbaixo.",
    category: "casa",
    maxPrice: 100,
  },
];

export function getGuideInfo(slug: string): GuideInfo | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function getGuideOffers(guide: GuideInfo, offers: Offer[]): Offer[] {
  return offers.filter((o) => o.category === guide.category && o.priceNew <= guide.maxPrice);
}
