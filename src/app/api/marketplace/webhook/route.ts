import { NextRequest, NextResponse } from "next/server";
import { getOrderByPaymentId, markOrderPaid } from "@/lib/marketplace";
import { getPayment } from "@/lib/mercadopago";
import {
  getVipAccount,
  getVipAccountBySubscriptionId,
  logReferralReward,
  markReferralRewardGranted,
  markWebhookEventProcessed,
  pushNextDueDate,
  saveVipAccount,
  type VipAccount,
} from "@/lib/vip";

// Recebe TODAS as notificações do Mercado Pago da conta — tanto do checkout
// do marketplace quanto da assinatura do Clickbaixo VIP, já que as duas
// usam a mesma aplicação/credenciais e o Mercado Pago só permite configurar
// uma URL de webhook por aplicação. Separamos pelo prefixo do
// external_reference: "vip-..." é assinatura, qualquer outra coisa é pedido
// do marketplace (ver createVipPixCharge e o checkout do marketplace).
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

    if (payment.externalReference.startsWith("vip-")) {
      await handleVipPaymentApproved(payment.externalReference, paymentId);
    } else {
      const existing = await getOrderByPaymentId(paymentId);
      if (existing && existing.status === "aguardando_pagamento") {
        await markOrderPaid(existing.id, paymentId);
      }
    }
  } catch {
    // Mercado Pago reenvia em caso de erro — não derruba o webhook por uma
    // falha pontual, só evita confirmar o pedido/assinatura sem ter certeza.
  }

  return NextResponse.json({ ok: true });
}

async function handleVipPaymentApproved(externalReference: string, paymentId: string) {
  // O Mercado Pago pode reenviar a mesma notificação mais de uma vez —
  // dedup por paymentId pra nunca renovar/conceder recompensa em dobro.
  const isNew = await markWebhookEventProcessed(`vip-payment-${paymentId}`);
  if (!isNew) return;

  const mpSubscriptionId = externalReference.slice("vip-".length);
  const account = await getVipAccountBySubscriptionId(mpSubscriptionId);
  if (!account) return;

  const wasFirstActivation = account.status !== "ativo";
  const renewed: VipAccount = {
    ...account,
    status: "ativo",
    nextDueDate: addDaysISO(new Date(), 30),
    updatedAt: new Date().toISOString(),
  };
  await saveVipAccount(renewed);

  // Programa de indicação: só na primeira ativação, e só uma vez por
  // indicado — dá 1 mês grátis pros dois (quem indicou e quem foi
  // indicado), empurrando o próximo vencimento de cada um.
  if (wasFirstActivation && renewed.referredBy && !renewed.referralRewardGrantedAt) {
    await grantReferralReward(renewed);
  }
}

async function grantReferralReward(referred: VipAccount) {
  const referrerEmail = referred.referredBy!;
  try {
    const referrer = await getVipAccount(referrerEmail);
    if (!referrer) throw new Error("Conta de quem indicou não foi encontrada.");

    await pushNextDueDate(referrer.email, 30);
    await pushNextDueDate(referred.email, 30);

    await logReferralReward({ referrerEmail, referredEmail: referred.email, success: true });
  } catch (err) {
    await logReferralReward({
      referrerEmail,
      referredEmail: referred.email,
      success: false,
      error: err instanceof Error ? err.message : "Erro desconhecido ao conceder recompensa.",
    });
  } finally {
    await markReferralRewardGranted(referred.email);
  }
}

function addDaysISO(from: Date, days: number): string {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
