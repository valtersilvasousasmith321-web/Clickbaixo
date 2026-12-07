import { NextRequest, NextResponse } from "next/server";
import { attachOrderPayment, createOrder, getProduct, getSeller } from "@/lib/marketplace";
import { createPixPayment, isMercadoPagoConfigured, MercadoPagoError } from "@/lib/mercadopago";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

// Gera a cobrança Pix do comprador. O valor cheio vai pra conta do
// Clickbaixo no Mercado Pago (sem split automático) — ver nota em
// src/lib/marketplace.ts sobre por quê o repasse ao vendedor é manual,
// só depois da entrega confirmada pelo admin.
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`checkout:${ip}`, 15, 10 * 60))) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde alguns minutos e tente de novo." },
      { status: 429 }
    );
  }

  if (!isMercadoPagoConfigured()) {
    return NextResponse.json(
      {
        error:
          "Pagamento indisponível: MERCADOPAGO_ACCESS_TOKEN não configurada no servidor. Adicione essa variável de ambiente na Vercel.",
      },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const productId = typeof body?.productId === "string" ? body.productId : "";
  const buyerName = typeof body?.buyerName === "string" ? body.buyerName.trim() : "";
  const buyerPhone = typeof body?.buyerPhone === "string" ? body.buyerPhone.replace(/\D/g, "") : "";
  const buyerEmail = typeof body?.buyerEmail === "string" ? body.buyerEmail.trim() : "";

  if (!productId || !buyerName || !buyerPhone || !buyerEmail) {
    return NextResponse.json({ error: "Preencha todos os campos." }, { status: 400 });
  }

  const product = await getProduct(productId);
  if (!product || product.status !== "approved") {
    return NextResponse.json({ error: "Produto indisponível." }, { status: 404 });
  }
  const seller = await getSeller(product.sellerId);
  if (!seller || seller.status !== "approved") {
    return NextResponse.json({ error: "Vendedor indisponível." }, { status: 404 });
  }

  const order = await createOrder({
    productId: product.id,
    productTitle: product.title,
    sellerId: seller.id,
    saleValue: product.price,
    buyerName,
    buyerPhone,
  });

  try {
    const pix = await createPixPayment({
      amount: product.price,
      description: `Clickbaixo Marketplace — ${product.title}`,
      payerEmail: buyerEmail,
      externalReference: order.id,
    });
    await attachOrderPayment(order.id, pix.paymentId);

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      pix: { qrCodeBase64: pix.qrCodeBase64, copiaECola: pix.copiaECola },
    });
  } catch (err) {
    const message = err instanceof MercadoPagoError ? err.message : "Não foi possível gerar o Pix.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
