import { randomBytes } from "crypto";
import { Redis } from "@upstash/redis";

// Marketplace de terceiros: pessoas de fora anunciam os próprios produtos
// dentro de uma aba separada do site (não mistura com ofertas de afiliado
// nem com "produtos próprios" do Valter). Igual Mercado Livre/OLX, todo
// vendedor passa por um cadastro com dados reais (pra dar um mínimo de
// confiança e, mais pra frente, permitir criar a subconta dele no Asaas
// pra receber a parte via split de pagamento) e fica "em análise" até
// alguém do admin aprovar ou recusar manualmente.

export type SellerStatus = "pending" | "approved" | "rejected";

export interface Seller {
  id: string;
  name: string;
  cpfCnpj: string;
  birthDate: string; // AAAA-MM-DD — pedido hoje pensando na futura subconta Asaas
  email: string;
  whatsapp: string;
  city?: string;
  instagram?: string;
  facebook?: string;
  status: SellerStatus;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  // Preenchido só quando a integração de split com o Asaas estiver pronta.
  asaasWalletId?: string;
}

const SELLERS_KEY = "marketplace:sellers"; // hash: id -> Seller

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function randomSellerId(): string {
  return randomBytes(4).toString("hex");
}

export async function createSeller(
  input: Omit<Seller, "id" | "status" | "createdAt" | "reviewedAt" | "rejectionReason" | "asaasWalletId">
): Promise<Seller> {
  const seller: Seller = {
    ...input,
    id: randomSellerId(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.hset(SELLERS_KEY, { [seller.id]: seller });
  return seller;
}

export async function getSeller(id: string): Promise<Seller | null> {
  const kv = getClient();
  if (!kv) return null;
  const seller = await kv.hget<Seller>(SELLERS_KEY, id);
  return seller ?? null;
}

export async function getAllSellers(): Promise<Seller[]> {
  const kv = getClient();
  if (!kv) return [];
  const all = await kv.hgetall<Record<string, Seller>>(SELLERS_KEY);
  if (!all) return [];
  return Object.values(all).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setSellerStatus(
  id: string,
  status: SellerStatus,
  rejectionReason?: string
): Promise<Seller | null> {
  const kv = getClient();
  if (!kv) return null;
  const seller = await getSeller(id);
  if (!seller) return null;
  const updated: Seller = {
    ...seller,
    status,
    reviewedAt: new Date().toISOString(),
    rejectionReason: status === "rejected" ? rejectionReason : undefined,
  };
  await kv.hset(SELLERS_KEY, { [id]: updated });
  return updated;
}
