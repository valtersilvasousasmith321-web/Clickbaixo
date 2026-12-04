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

export const CATEGORY_ORDER: CategoryKey[] = [
  "tv",
  "celular",
  "notebook",
  "eletrodomestico",
  "casa",
  "outro",
];
