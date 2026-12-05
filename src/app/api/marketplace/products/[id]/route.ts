import { NextRequest, NextResponse } from "next/server";
import { getProduct, getSeller } from "@/lib/marketplace";

// Detalhe público de um produto aprovado — usado na página de checkout.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product || product.status !== "approved") {
    return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  }
  const seller = await getSeller(product.sellerId);
  return NextResponse.json({
    product,
    sellerName: seller?.name ?? "Vendedor do marketplace",
  });
}
