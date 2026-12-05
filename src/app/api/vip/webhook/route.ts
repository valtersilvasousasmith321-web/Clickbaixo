import { NextRequest, NextResponse } from "next/server";
import { markWebhookEventProcessed, updateVipStatus, type VipStatus } from "@/lib/vip";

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
    await updateVipStatus(subscriptionId, newStatus);
  }

  return NextResponse.json({ ok: true });
}
