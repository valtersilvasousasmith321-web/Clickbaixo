// Integração com a API do Asaas (asaas.com) — gateway de pagamento já usado
// em outros projetos do Valter, agora pra cobrar a assinatura mensal do
// Clickbaixo VIP via Pix recorrente.
//
// Variáveis de ambiente necessárias (configurar na Vercel):
// - ASAAS_API_KEY: chave de API (começa com "$aact_prod_" em produção ou
//   "$aact_hmlg_" em sandbox).
// - ASAAS_API_URL (opcional): por padrão usa produção
//   (https://api.asaas.com/v3). Pra testar primeiro, use
//   https://api-sandbox.asaas.com/v3 com uma chave de sandbox.
//
// A API do Asaas autentica pelo header "access_token" (não usa
// "Authorization: Bearer").

const DEFAULT_BASE_URL = "https://api.asaas.com/v3";

export function isAsaasConfigured(): boolean {
  return Boolean(process.env.ASAAS_API_KEY);
}

function getBaseUrl(): string {
  return process.env.ASAAS_API_URL || DEFAULT_BASE_URL;
}

class AsaasError extends Error {
  constructor(
    message: string,
    public status: number,
    public details: unknown
  ) {
    super(message);
    this.name = "AsaasError";
  }
}

async function asaasFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const apiKey = process.env.ASAAS_API_KEY;
  if (!apiKey) {
    throw new AsaasError("ASAAS_API_KEY não configurada no servidor.", 500, null);
  }

  const res = await fetch(`${getBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Clickbaixo/1.0 (clickbaixo.com.br)",
      access_token: apiKey,
      ...(init?.headers ?? {}),
    },
  });

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const description =
      body?.errors?.[0]?.description ?? body?.message ?? "Erro desconhecido na API do Asaas";
    throw new AsaasError(description, res.status, body);
  }

  return body as T;
}

export interface AsaasCustomer {
  id: string;
  name: string;
  email: string | null;
  cpfCnpj: string;
}

export async function createAsaasCustomer(input: {
  name: string;
  cpfCnpj: string;
  email: string;
  mobilePhone?: string;
}): Promise<AsaasCustomer> {
  return asaasFetch<AsaasCustomer>("/customers", {
    method: "POST",
    body: JSON.stringify({
      name: input.name,
      cpfCnpj: input.cpfCnpj.replace(/\D/g, ""),
      email: input.email,
      mobilePhone: input.mobilePhone?.replace(/\D/g, ""),
    }),
  });
}

export interface AsaasSubscription {
  id: string;
  customer: string;
  value: number;
  nextDueDate: string;
  status: string;
}

// Primeira cobrança vence amanhã — não faz sentido cobrar "hoje" porque o
// Asaas pode recusar uma data já vencida dependendo do horário.
function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export async function createAsaasSubscription(input: {
  customerId: string;
  value: number;
}): Promise<AsaasSubscription> {
  return asaasFetch<AsaasSubscription>("/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      customer: input.customerId,
      billingType: "PIX",
      value: input.value,
      cycle: "MONTHLY",
      nextDueDate: tomorrowISO(),
      description: "Assinatura Clickbaixo VIP",
    }),
  });
}

export async function getAsaasSubscription(subscriptionId: string): Promise<AsaasSubscription> {
  return asaasFetch<AsaasSubscription>(`/subscriptions/${encodeURIComponent(subscriptionId)}`);
}

// Empurra a próxima cobrança (ainda não gerada) da assinatura alguns dias
// pra frente — é como concedemos "1 mês grátis" de recompensa no programa
// de indicação, sem mexer em valor, forma de pagamento ou qualquer outra
// configuração da assinatura. PUT /v3/subscriptions/{id} com nextDueDate só
// afeta a cobrança futura por padrão (não altera cobranças já geradas).
export async function pushSubscriptionNextDueDate(
  subscriptionId: string,
  days: number
): Promise<AsaasSubscription> {
  const current = await getAsaasSubscription(subscriptionId);
  const next = new Date(`${current.nextDueDate}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  const newDate = next.toISOString().slice(0, 10);
  return asaasFetch<AsaasSubscription>(`/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: "PUT",
    body: JSON.stringify({ nextDueDate: newDate }),
  });
}

interface AsaasPaymentListResponse {
  data: { id: string; status: string }[];
}

export async function getFirstPaymentId(subscriptionId: string): Promise<string | null> {
  const result = await asaasFetch<AsaasPaymentListResponse>(
    `/payments?subscription=${encodeURIComponent(subscriptionId)}&limit=1`
  );
  return result.data[0]?.id ?? null;
}

export interface AsaasPixQrCode {
  encodedImage: string; // PNG em base64
  payload: string; // código "copia e cola"
  expirationDate: string | null;
}

export async function getPixQrCode(paymentId: string): Promise<AsaasPixQrCode> {
  return asaasFetch<AsaasPixQrCode>(`/payments/${encodeURIComponent(paymentId)}/pixQrCode`);
}

export { AsaasError };
