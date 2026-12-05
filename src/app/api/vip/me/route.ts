import { NextRequest, NextResponse } from "next/server";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";
import { getFirstPaymentId, getPixQrCode, isAsaasConfigured } from "@/lib/asaas";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("vip_session")?.value;
  const email = await getVipSessionEmail(token);
  if (!email) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const account = await getVipAccount(email);
  if (!account) {
    return NextResponse.json({ error: "Conta não encontrada." }, { status: 404 });
  }

  // Se ainda está pendente, manda de novo o QR code da cobrança em aberto
  // pra pessoa poder pagar sem precisar se recadastrar.
  let pix = null;
  if (account.status === "pendente" && isAsaasConfigured()) {
    try {
      const paymentId = await getFirstPaymentId(account.asaasSubscriptionId);
      if (paymentId) {
        const qr = await getPixQrCode(paymentId);
        pix = { qrCodeImage: qr.encodedImage, copiaECola: qr.payload, expirationDate: qr.expirationDate };
      }
    } catch {
      // Se o Asaas falhar aqui, não derruba a página — só não mostra o QR de novo.
    }
  }

  return NextResponse.json({
    email: account.email,
    name: account.name,
    status: account.status,
    pix,
  });
}
