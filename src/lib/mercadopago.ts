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
  expirationDate: string | null;
}

export async function createPixPayment(input: {
  amount: number;
  description: string;
  payerEmail: string;
  externalReference: string;
  /** CPF/CNPJ do pagador (só números). Reduz chance de recusa pelo Mercado Pago em Pix. */
  payerCpfCnpj?: string;
  /** Minutos até o QR code expirar (padrão: 30 min, igual o do Mercado Pago). */
  expiresInMinutes?: number;
}): Promise<PixPaymentResult> {
  const expiresInMinutes = input.expiresInMinutes ?? 30;
  const dateOfExpiration = new Date(Date.now() + expiresInMinutes * 60_000).toISOString();

  const body = await mpFetch<{
    id: number;
    status: string;
    date_of_expiration?: string;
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
      payer: {
        email: input.payerEmail,
        ...(input.payerCpfCnpj
          ? {
              identification: {
                type: input.payerCpfCnpj.length > 11 ? "CNPJ" : "CPF",
                number: input.payerCpfCnpj,
              },
            }
          : {}),
      },
      external_reference: input.externalReference,
      notification_url: "https://clickbaixo.com.br/api/marketplace/webhook",
      date_of_expiration: dateOfExpiration,
    }),
  });

  return {
    paymentId: String(body.id),
    status: body.status,
    qrCodeBase64: body.point_of_interaction?.transaction_data?.qr_code_base64 ?? "",
    copiaECola: body.point_of_interaction?.transaction_data?.qr_code ?? "",
    expirationDate: body.date_of_expiration ?? dateOfExpiration,
  };
}

export interface PaymentDetails {
  id: string;
  status: string;
  externalReference: string;
  /** Só vem preenchido se o pagamento ainda for um Pix em aberto. */
  pix: { qrCodeBase64: string; copiaECola: string } | null;
}

export async function getPayment(paymentId: string): Promise<PaymentDetails> {
  const body = await mpFetch<{
    id: number;
    status: string;
    external_reference: string;
    point_of_interaction?: {
      transaction_data?: { qr_code_base64?: string; qr_code?: string };
    };
  }>(`/v1/payments/${paymentId}`);

  const txData = body.point_of_interaction?.transaction_data;
  return {
    id: String(body.id),
    status: body.status,
    externalReference: body.external_reference,
    pix:
      body.status === "pending" && txData?.qr_code_base64
        ? { qrCodeBase64: txData.qr_code_base64, copiaECola: txData.qr_code ?? "" }
        : null,
  };
}

// ---- Clickbaixo VIP (assinatura mensal R$9,90) ----
//
// O Mercado Pago não oferece Pix recorrente de verdade pela API padrão (só
// via "Pix Automático", que exige adesão separada junto ao banco do
// pagador). Então reproduzimos o mesmo comportamento que o Asaas tinha:
// cada ciclo é um pagamento Pix avulso de R$9,90, e quem controla a data do
// próximo ciclo somos nós (campo nextDueDate em VipAccount, não o Mercado
// Pago). external_reference de cada cobrança é sempre
// "vip-<mpSubscriptionId>" pra o webhook achar a conta certa.
export async function createVipPixCharge(input: {
  mpSubscriptionId: string;
  payerEmail: string;
  payerCpfCnpj?: string;
  // Preço diferente do padrão (R$9,90) — usado só no 1º ciclo de quem
  // entrou numa promoção (ex.: promoção de Natal, R$1,99). Omitido = preço
  // cheio normal.
  amount?: number;
}): Promise<PixPaymentResult> {
  return createPixPayment({
    amount: input.amount ?? 9.9,
    description:
      input.amount !== undefined
        ? `Assinatura Clickbaixo VIP (promoção)`
        : "Assinatura Clickbaixo VIP",
    payerEmail: input.payerEmail,
    payerCpfCnpj: input.payerCpfCnpj,
    externalReference: `vip-${input.mpSubscriptionId}`,
    // Pix de assinatura fica aberto por 24h (dá tempo da pessoa ver e pagar,
    // diferente do checkout do marketplace que é na hora).
    expiresInMinutes: 24 * 60,
  });
}
