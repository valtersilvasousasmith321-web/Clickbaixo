import { NextRequest, NextResponse } from "next/server";
import { getOrderByPaymentId, markOrderPaid } from "@/lib/marketplace";
import { getPayment } from "@/lib/mercadopago";

// Recebe as notificações do Mercado Pago sobre o pagamento do comprador no
// marketplace.
//
// Configuração necessária: ao criar a aplicação em
// https://www.mercadopago.com.br/developers/panel, configurar a URL de
// notificação (webhook) pra https://clickbaixo.com.br/api/marketplace/webhook
// (também já mandamos essa URL em cada pagamento criado, ver
// src/lib/mercadopago.ts).
//
// O Mercado Pago manda só {type, data: {id}} e espera que a gente busque
// os detalhes de verdade na API antes de confiar em qualquer coisa — nunca
// confiamos em status vindo direto do corpo da notificação.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  const paymentId =
    body?.type === "payment" ? String(body?.data?.id ?? "") : req.nextUrl.searchParams.get("id") ?? "";

  if (!paymentId) {
    return NextResponse.json({ ok: true }); // notificação que não é de pagamento — ignora
  }

  try {
    const payment = await getPayment(paymentId);
    if (payment.status !== "approved") {
      return NextResponse.json({ ok: true });
    }

    const existing = await getOrderByPaymentId(paymentId);
    if (existing && existing.status === "aguardando_pagamento") {
      await markOrderPaid(existing.id, paymentId);
    }
  } catch {
    // Mercado Pago reenvia em caso de erro — não derruba o webhook por uma
    // falha pontual, só evita confirmar o pedido sem ter certeza.
  }

  return NextResponse.json({ ok: true });
}
