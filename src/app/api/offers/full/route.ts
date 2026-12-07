import { NextResponse } from "next/server";
import { getActiveOffers } from "@/lib/offers";
import { getApprovedProductsAsOffers } from "@/lib/marketplace";

// Endpoint público e só-leitura com o catálogo completo (ofertas afiliadas +
// produtos aprovados do marketplace), igual ao que a home já mostra — usado
// pela busca do site pra conseguir encontrar qualquer produto, mesmo os que
// não estão entre a prévia de cada categoria na home (ver HOMEPAGE_CATEGORY_
// PREVIEW_LIMIT em src/app/page.tsx). Deliberadamente separado de
// /api/offers (que o painel admin usa pra editar/excluir) pra não misturar
// produtos do marketplace numa lista que o admin trata como só-ofertas.
export async function GET() {
  const [baseOffers, marketplaceOffers] = await Promise.all([
    getActiveOffers(),
    getApprovedProductsAsOffers(),
  ]);
  return NextResponse.json([...baseOffers, ...marketplaceOffers]);
}
