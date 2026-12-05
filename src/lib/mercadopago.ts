// Integração com a API do Mercado Pago — usada só pro checkout do
// marketplace (comprador paga o valor cheio direto pra conta do
// Clickbaixo; o repasse da parte do vendedor é manual via Pix, depois que
// o admin confirma a entrega — ver src/lib/marketplace.ts pra entender
// por quê não usamos o split automático).
//
// Variável de ambiente necessária (configurar na Vercel):
// - MERCADOPAGO_ACCESS_TOKEN: access token da aplicação criada em
//   https://www.mercadopago.com.br/developers/panel (produção começa com
//   "APP_USR-"; pra testar primeiro, use as credenciais de teste do painel).
// - MERCADOPAGO_WEBHOOK_SECRET (opcional, recomendado): usado pra validar
//   a assinatura das notificações recebidas em /api/marketplace/webhook.

const BASE_URL = "https://api.mercadopago.com";

export function isMercadoPagoConfigured(): boolean {
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

export class MercadoPagoError extends Error {
  constructor(
    message: string,
    public status: number,
    public details: unknown
  ) {
    super(message);
    this.name = "MercadoPagoError";
  }
}

async function mpFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) {
    throw new MercadoPagoError("MERCADOPAGO_ACCESS_TOKEN não configurada no servidor.", 500, null);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const description = body?.message ?? "Erro desconhecido na API do Mercado Pago";
    throw new MercadoPagoError(description, res.status, body);
  }

  return body as T;
}

export interface PixPaymentResult {
  paymentId: string;
  status: string;
  qrCodeBase64: string;
  copiaECola: string;
}

export async function createPixPayment(input: {
  amount: number;
  description: string;
  payerEmail: string;
  externalReference: string;
}): Promise<PixPaymentResult> {
  const body = await mpFetch<{
    id: number;
    status: string;
    point_of_interaction?: {
      transaction_data?: { qr_code_base64?: string; qr_code?: string };
    };
  }>("/v1/payments", {
    method: "POST",
    headers: {
      // Evita pagamento duplicado em caso de retry de rede do nosso lado.
      "X-Idempotency-Key": input.externalReference,
    },
    body: JSON.stringify({
      transaction_amount: input.amount,
      description: input.description,
      payment_method_id: "pix",
      payer: { email: input.payerEmail },
      external_reference: input.externalReference,
      notification_url: "https://clickbaixo.com.br/api/marketplace/webhook",
    }),
  });

  return {
    paymentId: String(body.id),
    status: body.status,
    qrCodeBase64: body.point_of_interaction?.transaction_data?.qr_code_base64 ?? "",
    copiaECola: body.point_of_interaction?.transaction_data?.qr_code ?? "",
  };
}

export async function getPayment(paymentId: string): Promise<{ id: string; status: string; externalReference: string }> {
  const body = await mpFetch<{ id: number; status: string; external_reference: string }>(
    `/v1/payments/${paymentId}`
  );
  return { id: String(body.id), status: body.status, externalReference: body.external_reference };
}
