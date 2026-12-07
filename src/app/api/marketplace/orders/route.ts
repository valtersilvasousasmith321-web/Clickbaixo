import { NextRequest, NextResponse } from "next/server";
import { getOrdersBySeller, getSeller } from "@/lib/marketplace";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

// Consulta pública (escopada por vendedor) pra ele ver os próprios pedidos
// pagos e pegar o contato do comprador pra combinar a entrega — mesmo
// esquema de acesso por link usado em /marketplace/vender/produtos.
export async function GET(req: NextRequest) {
  const sellerId = req.nextUrl.searchParams.get("seller");
  if (!sellerId) return NextResponse.json({ error: "seller obrigatório" }, { status: 400 });

  // O sellerId funciona como "senha" de acesso ao contato dos compradores
  // (nome/telefone) — limita tentativas por IP pra dificultar varredura de
  // IDs por força bruta.
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`marketplace-orders:${ip}`, 20, 10 * 60))) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde alguns minutos e tente de novo." },
      { status: 429 }
    );
  }

  const seller = await getSeller(sellerId);
  if (!seller) return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });

  const orders = await getOrdersBySeller(sellerId);
  return NextResponse.json({ sellerName: seller.name, orders });
}
