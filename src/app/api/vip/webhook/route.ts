import { NextRequest, NextResponse } from "next/server";
import {
  getVipAccount,
  logReferralReward,
  markReferralRewardGranted,
  markWebhookEventProcessed,
  updateVipStatus,
  type VipAccount,
  type VipStatus,
} from "@/lib/vip";
import { pushSubscriptionNextDueDate } from "@/lib/asaas";

// Recebe as notificações do Asaas sobre pagamentos da assinatura VIP.
//
// Configuração necessária no Asaas (painel ou API): criar um Webhook
// apontando pra https://clickbaixo.com.br/api/vip/webhook, eventos de
// cobrança (PAYMENT_CONFIRMED, PAYMENT_RECEIVED, PAYMENT_OVERDUE,
// PAYMENT_REFUNDED pelo menos), com um authToken de 32+ caracteres — esse
// mesmo valor vai na variável de ambiente ASAAS_WEBHOOK_TOKEN aqui na
// Vercel. O Asaas manda esse token de volta no header "asaas-access-token"
// em toda notificação, e é isso que validamos abaixo antes de confiar em
// qualquer coisa do corpo da requisição.

const STATUS_BY_EVENT: Record<string, VipStatus> = {
  PAYMENT_CONFIRMED: "ativo",
  PAYMENT_RECEIVED: "ativo",
  PAYMENT_OVERDUE: "atrasado",
  PAYMENT_REFUNDED: "cancelado",
  PAYMENT_DELETED: "cancelado",
  SUBSCRIPTION_DELETED: "cancelado",
};

export async function POST(req: NextRequest) {
  const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN;
  if (!expectedToken) {
    // Fail closed: sem token configurado, não aceitamos nenhuma notificação.
    return NextResponse.json({ error: "Webhook não configurado." }, { status: 500 });
  }

  const receivedToken = req.headers.get("asaas-access-token");
  if (receivedToken !== expectedToken) {
    return NextResponse.json({ error: "Token inválido." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.event) {
    return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
  }

  // O Asaas pode reenviar o mesmo evento mais de uma vez — ignora se já
  // processamos esse id antes.
  if (body.id) {
    const isNew = await markWebhookEventProcessed(body.id);
    if (!isNew) return NextResponse.json({ ok: true, duplicate: true });
  }

  const newStatus = STATUS_BY_EVENT[body.event as string];
  const subscriptionId = body.payment?.subscription as string | undefined;

  if (newStatus && subscriptionId) {
    const result = await updateVipStatus(subscriptionId, newStatus);
    if (
      result?.justActivated &&
      result.account.referredBy &&
      !result.account.referralRewardGrantedAt
    ) {
      await grantReferralReward(result.account);
    }
  }

  return NextResponse.json({ ok: true });
}

// Programa de indicação: quando o indicado ativa a assinatura pela primeira
// vez (primeiro pagamento confirmado), empurra ~30 dias a próxima cobrança
// de quem indicou E de quem foi indicado no Asaas — na prática, 1 mês
// grátis pros dois. Tudo dentro de try/catch: se o Asaas falhar aqui, a
// ativação da conta (que já aconteceu acima) não é afetada — só fica sem a
// recompensa automática, registrada no painel /admin pra ajustar na mão se
// precisar. Em qualquer caso (sucesso ou falha), marca como já tentado pra
// nunca conceder duas vezes pro mesmo indicado.
async function grantReferralReward(referred: VipAccount) {
  const referrerEmail = referred.referredBy!;
  try {
    const referrer = await getVipAccount(referrerEmail);
    if (!referrer) throw new Error("Conta de quem indicou não foi encontrada.");

    await pushSubscriptionNextDueDate(referrer.asaasSubscriptionId, 30);
    await pushSubscriptionNextDueDate(referred.asaasSubscriptionId, 30);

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
