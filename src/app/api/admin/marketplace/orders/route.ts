import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { confirmOrderDelivery, confirmOrderPayout, getAllOrders, getAllSellers } from "@/lib/marketplace";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [orders, sellers] = await Promise.all([getAllOrders(), getAllSellers()]);
  // Pedidos "aguardando_pagamento" nunca foram pagos de fato (comprador saiu
  // sem pagar o Pix) — não interessa mostrar isso no painel.
  const relevant = orders.filter((o) => o.status !== "aguardando_pagamento");

  return NextResponse.json({ orders: relevant, sellers });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "";
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });

  if (action === "confirm-delivery") {
    const order = await confirmOrderDelivery(id);
    if (!order) return NextResponse.json({ error: "Pedido não encontrado ou em status inválido." }, { status: 404 });
    return NextResponse.json({ ok: true, order });
  }

  if (action === "confirm-payout") {
    const order = await confirmOrderPayout(id);
    if (!order) return NextResponse.json({ error: "Pedido não encontrado ou em status inválido." }, { status: 404 });
    return NextResponse.json({ ok: true, order });
  }

  return NextResponse.json({ error: "Ação desconhecida." }, { status: 400 });
}
