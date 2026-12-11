import { NextRequest, NextResponse } from "next/server";
import { getVipAccount, getVipSessionEmail, saveVipAccount } from "@/lib/vip";
import { createVipPixCharge, getPayment, isMercadoPagoConfigured } from "@/lib/mercadopago";

// Um ciclo mensal vence quando hoje já passou de nextDueDate.
function isCycleDue(nextDueDate: string): boolean {
  return new Date(`${nextDueDate}T00:00:00Z`).getTime() <= Date.now();
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get("vip_session")?.value;
  const email = await getVipSessionEmail(token);
  if (!email) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  let account = await getVipAccount(email);
  if (!account) {
    return NextResponse.json({ error: "Conta não encontrada." }, { status: 404 });
  }

  let pix = null;
  if (!isMercadoPagoConfigured()) {
    return NextResponse.json({
      email: account.email,
      name: account.name,
      status: account.status,
      pix,
    });
  }

  try {
    // Conta ativa com ciclo vencido: vira "atrasado" e gera a cobrança do
    // próximo mês agora. O acesso de quem já pagou algum dia não é
    // bloqueado por nós — não tem como "cobrar na marra" como cartão faria,
    // só mostra que tem um Pix novo pra pagar.
    if (account.status === "ativo" && isCycleDue(account.nextDueDate)) {
      account = { ...account, status: "atrasado", updatedAt: new Date().toISOString() };
      await saveVipAccount(account);
    }

    if (
      (account.status === "pendente" || account.status === "atrasado") &&
      account.lastPaymentId
    ) {
      // Reaproveita o QR do pagamento em aberto (sem gerar cobrança nova)
      // enquanto ele ainda não expirou.
      const payment = await getPayment(account.lastPaymentId);
      if (payment.pix) {
        pix = { qrCodeImage: payment.pix.qrCodeBase64, copiaECola: payment.pix.copiaECola, expirationDate: null };
      } else {
        // Expirou ou foi cancelado — gera um Pix novo pro mesmo ciclo. Se
        // ainda é o 1º ciclo (nunca ativou) e a conta tem preço promocional
        // guardado, mantém esse preço — nunca cobra o cheio por causa de o
        // Pix anterior ter expirado.
        const charge = await createVipPixCharge({
          mpSubscriptionId: account.mpSubscriptionId,
          payerEmail: account.email,
          payerCpfCnpj: account.cpfCnpj,
          amount: account.status === "pendente" ? account.firstCyclePromoPrice : undefined,
        });
        account = { ...account, lastPaymentId: charge.paymentId, updatedAt: new Date().toISOString() };
        await saveVipAccount(account);
        pix = {
          qrCodeImage: charge.qrCodeBase64,
          copiaECola: charge.copiaECola,
          expirationDate: charge.expirationDate,
        };
      }
    }
  } catch {
    // Se o Mercado Pago falhar aqui, não derruba a página — só não mostra o QR de novo.
  }

  return NextResponse.json({
    email: account.email,
    name: account.name,
    status: account.status,
    pix,
  });
}
