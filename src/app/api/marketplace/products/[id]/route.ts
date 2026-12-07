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
  // Nunca devolve product.sellerId cru pro público: esse id também serve
  // como "senha" de acesso aos pedidos do vendedor (nome/telefone de
  // compradores, ver /api/marketplace/orders) — expor ele aqui deixaria
  // qualquer visitante da página do produto puxar os dados de contato dos
  // clientes desse vendedor.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- descartando sellerId de propósito
  const { sellerId: _sellerId, ...publicProduct } = product;
  return NextResponse.json({
    product: publicProduct,
    sellerName: seller?.name ?? "Vendedor do marketplace",
  });
}
