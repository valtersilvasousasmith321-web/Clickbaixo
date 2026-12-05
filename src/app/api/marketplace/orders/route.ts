import { NextRequest, NextResponse } from "next/server";
import { getOrdersBySeller, getSeller } from "@/lib/marketplace";

// Consulta pública (escopada por vendedor) pra ele ver os próprios pedidos
// pagos e pegar o contato do comprador pra combinar a entrega — mesmo
// esquema de acesso por link usado em /marketplace/vender/produtos.
export async function GET(req: NextRequest) {
  const sellerId = req.nextUrl.searchParams.get("seller");
  if (!sellerId) return NextResponse.json({ error: "seller obrigatório" }, { status: 400 });

  const seller = await getSeller(sellerId);
  if (!seller) return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });

  const orders = await getOrdersBySeller(sellerId);
  return NextResponse.json({ sellerName: seller.name, orders });
}
