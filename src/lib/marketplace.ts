import { randomBytes } from "crypto";
import { Redis } from "@upstash/redis";
import type { Offer } from "@/lib/offers";

// Marketplace de terceiros: pessoas de fora anunciam os próprios produtos,
// misturados na mesma grade das ofertas de afiliado e dos produtos
// próprios (ver toOfferLike no fim do arquivo) — só o clique leva pro
// checkout interno do marketplace em vez do link de afiliado/WhatsApp.
// Igual Mercado Livre/OLX, todo vendedor passa por um cadastro com dados
// reais e fica "em análise" até alguém do admin aprovar ou recusar
// manualmente — e cada produto também passa por aprovação antes de entrar
// na grade.
//
// Segurança da venda: o comprador paga o valor cheio direto pra conta do
// Clickbaixo (Mercado Pago), sem split automático — o split de pagamento
// das plataformas libera o dinheiro pro vendedor na hora, o que não dá a
// trava de "só libera depois que eu confirmar a entrega" que a gente
// precisa. Em vez disso, o pedido fica "pago, aguardando confirmação de
// entrega" e só quando o admin confirmar manualmente é que ele faz o
// repasse da parte do vendedor via Pix (chave cadastrada no perfil dele)
// e marca o pedido como repassado. Mesmo modelo de controle manual já
// usado com os parceiros (ver partners.ts).

export type SellerStatus = "pending" | "approved" | "rejected";

export interface Seller {
  id: string;
  name: string;
  cpfCnpj: string;
  birthDate: string; // AAAA-MM-DD
  email: string;
  whatsapp: string;
  pixKey: string; // usada pro repasse manual da parte do vendedor após a entrega confirmada
  city?: string;
  instagram?: string;
  facebook?: string;
  status: SellerStatus;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export type ProductStatus = "pending" | "approved" | "rejected";

export interface MarketplaceProduct {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  category: Offer["category"];
  status: ProductStatus;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

// Converte um produto do marketplace num objeto no formato de Offer, só
// pra renderização — nunca é salvo na lista de ofertas. É assim que ele
// entra na mesma grade (home, categoria) usando o OfferCard normal; o
// card reconhece marketplaceProductId e troca o destino do clique e os
// textos (ver src/components/OfferCard.tsx).
export function toOfferLike(product: MarketplaceProduct, sellerName: string): Offer {
  return {
    id: `mkt-${product.id}`,
    title: product.title,
    category: product.category,
    priceOld: null,
    priceNew: product.price,
    imageUrl: product.imageUrl,
    affiliateUrl: `/marketplace/produto/${product.id}`,
    createdAt: product.createdAt,
    marketplaceProductId: product.id,
    marketplaceSellerName: sellerName,
  };
}

export type OrderStatus =
  | "aguardando_pagamento"
  | "pago_aguardando_entrega"
  | "entrega_confirmada"
  | "repassado"
  | "cancelado";

export interface MarketplaceOrder {
  id: string;
  productId: string;
  productTitle: string; // snapshot, pra não depender do produto continuar existindo
  sellerId: string;
  saleValue: number;
  commissionPercent: number;
  commissionValue: number; // fica com o Clickbaixo
  sellerPayout: number; // valor a repassar pro vendedor
  buyerName: string;
  buyerPhone: string;
  status: OrderStatus;
  mpPaymentId?: string;
  createdAt: string;
  paidAt?: string;
  deliveryConfirmedAt?: string;
  payoutConfirmedAt?: string;
}

const SELLERS_KEY = "marketplace:sellers"; // hash: id -> Seller
const PRODUCTS_KEY = "marketplace:products"; // hash: id -> MarketplaceProduct
const ORDERS_KEY = "marketplace:orders"; // lista: MarketplaceOrder
const COMMISSION_PERCENT_KEY = "marketplace:commission-percent"; // número (%)

// Comissão do Clickbaixo sobre a venda do vendedor terceiro. Começa num
// valor médio — ajustável a qualquer momento no /admin.
const DEFAULT_COMMISSION_PERCENT = 12;

function getClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function randomSellerId(): string {
  // 16 bytes (não 4 como o ID de produto) porque esse ID também funciona
  // como "senha" de acesso ao próprio painel de pedidos do vendedor
  // (/api/marketplace/orders?seller=...), que devolve nome e telefone de
  // compradores — precisa ser impraticável de adivinhar por força bruta.
  return randomBytes(16).toString("hex");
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

function randomProductId(): string {
  return randomBytes(4).toString("hex");
}

export async function createProduct(
  input: Omit<MarketplaceProduct, "id" | "status" | "createdAt" | "reviewedAt" | "rejectionReason">
): Promise<MarketplaceProduct> {
  const product: MarketplaceProduct = {
    ...input,
    id: randomProductId(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.hset(PRODUCTS_KEY, { [product.id]: product });
  return product;
}

export async function getProduct(id: string): Promise<MarketplaceProduct | null> {
  const kv = getClient();
  if (!kv) return null;
  const product = await kv.hget<MarketplaceProduct>(PRODUCTS_KEY, id);
  return product ?? null;
}

export async function getAllProducts(): Promise<MarketplaceProduct[]> {
  const kv = getClient();
  if (!kv) return [];
  const all = await kv.hgetall<Record<string, MarketplaceProduct>>(PRODUCTS_KEY);
  if (!all) return [];
  return Object.values(all).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getApprovedProducts(): Promise<MarketplaceProduct[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.status === "approved");
}

// Usado pelas páginas de grade (home, categoria) pra misturar os produtos
// do marketplace junto com as ofertas de afiliado/produto próprio.
export async function getApprovedProductsAsOffers(): Promise<Offer[]> {
  const [products, sellers] = await Promise.all([getApprovedProducts(), getAllSellers()]);
  const sellerNameById = new Map(sellers.map((s) => [s.id, s.name]));
  return products.map((p) => toOfferLike(p, sellerNameById.get(p.sellerId) ?? "Vendedor do marketplace"));
}

export async function setProductStatus(
  id: string,
  status: ProductStatus,
  rejectionReason?: string
): Promise<MarketplaceProduct | null> {
  const kv = getClient();
  if (!kv) return null;
  const product = await getProduct(id);
  if (!product) return null;
  const updated: MarketplaceProduct = {
    ...product,
    status,
    reviewedAt: new Date().toISOString(),
    rejectionReason: status === "rejected" ? rejectionReason : undefined,
  };
  await kv.hset(PRODUCTS_KEY, { [id]: updated });
  return updated;
}

export async function getCommissionPercent(): Promise<number> {
  const kv = getClient();
  if (!kv) return DEFAULT_COMMISSION_PERCENT;
  const value = await kv.get<number>(COMMISSION_PERCENT_KEY);
  return value ?? DEFAULT_COMMISSION_PERCENT;
}

export async function setCommissionPercent(percent: number): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  await kv.set(COMMISSION_PERCENT_KEY, percent);
}

export async function createOrder(input: {
  productId: string;
  productTitle: string;
  sellerId: string;
  saleValue: number;
  buyerName: string;
  buyerPhone: string;
}): Promise<MarketplaceOrder> {
  const commissionPercent = await getCommissionPercent();
  const commissionValue = Math.round(input.saleValue * (commissionPercent / 100) * 100) / 100;
  const sellerPayout = Math.round((input.saleValue - commissionValue) * 100) / 100;

  const order: MarketplaceOrder = {
    id: `pedido-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    productId: input.productId,
    productTitle: input.productTitle,
    sellerId: input.sellerId,
    saleValue: input.saleValue,
    commissionPercent,
    commissionValue,
    sellerPayout,
    buyerName: input.buyerName,
    buyerPhone: input.buyerPhone,
    status: "aguardando_pagamento",
    createdAt: new Date().toISOString(),
  };
  const kv = getClient();
  if (kv) await kv.rpush(ORDERS_KEY, order);
  return order;
}

export async function getAllOrders(): Promise<MarketplaceOrder[]> {
  const kv = getClient();
  if (!kv) return [];
  const list = await kv.lrange<MarketplaceOrder>(ORDERS_KEY, 0, -1);
  return list.reverse();
}

// Pedidos de um vendedor específico, só os que já foram pagos — é assim
// que ele fica sabendo que vendeu e pega o contato do comprador pra
// combinar a entrega (ver /marketplace/vender/pedidos).
export async function getOrdersBySeller(sellerId: string): Promise<MarketplaceOrder[]> {
  const all = await getAllOrders();
  return all.filter((o) => o.sellerId === sellerId && o.status !== "aguardando_pagamento");
}

async function replaceOrder(updated: MarketplaceOrder): Promise<void> {
  const kv = getClient();
  if (!kv) return;
  const list = await kv.lrange<MarketplaceOrder>(ORDERS_KEY, 0, -1);
  const index = list.findIndex((o) => o.id === updated.id);
  if (index === -1) return;
  await kv.lset(ORDERS_KEY, index, updated);
}

export async function attachOrderPayment(id: string, mpPaymentId: string): Promise<MarketplaceOrder | null> {
  const orders = await getAllOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return null;
  const updated: MarketplaceOrder = { ...order, mpPaymentId };
  await replaceOrder(updated);
  return updated;
}

export async function getOrderByPaymentId(mpPaymentId: string): Promise<MarketplaceOrder | null> {
  const orders = await getAllOrders();
  return orders.find((o) => o.mpPaymentId === mpPaymentId) ?? null;
}

export async function markOrderPaid(id: string, mpPaymentId: string): Promise<MarketplaceOrder | null> {
  const orders = await getAllOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return null;
  const updated: MarketplaceOrder = {
    ...order,
    status: "pago_aguardando_entrega",
    mpPaymentId,
    paidAt: new Date().toISOString(),
  };
  await replaceOrder(updated);
  return updated;
}

export async function confirmOrderDelivery(id: string): Promise<MarketplaceOrder | null> {
  const orders = await getAllOrders();
  const order = orders.find((o) => o.id === id);
  if (!order || order.status !== "pago_aguardando_entrega") return null;
  const updated: MarketplaceOrder = {
    ...order,
    status: "entrega_confirmada",
    deliveryConfirmedAt: new Date().toISOString(),
  };
  await replaceOrder(updated);
  return updated;
}

export async function confirmOrderPayout(id: string): Promise<MarketplaceOrder | null> {
  const orders = await getAllOrders();
  const order = orders.find((o) => o.id === id);
  if (!order || order.status !== "entrega_confirmada") return null;
  const updated: MarketplaceOrder = {
    ...order,
    status: "repassado",
    payoutConfirmedAt: new Date().toISOString(),
  };
  await replaceOrder(updated);
  return updated;
}
