"use client";

import { useEffect, useState } from "react";
import type { Offer, OfferDiagnostic } from "@/lib/offers";
import { isOfferExpired } from "@/lib/offer-expiry";
import type { StatsSummary, PeriodReport } from "@/lib/stats";
import type { Subscriber } from "@/lib/subscribers";
import type { VipAdCheck, VipReferralReward, VipSearchRequest, VipStatus } from "@/lib/vip";
import type { Partner, PartnerClickBreakdown, PartnerSale } from "@/lib/partners";
import type { MarketplaceOrder, MarketplaceProduct, Seller } from "@/lib/marketplace";
import type { AffiliateLink, AffiliateAuditEntry } from "@/lib/affiliate-links";
import type { VitrineBanner } from "@/lib/vitrine";
import { SITE_INFO } from "@/lib/site-info";
import { getPartnerName } from "@/lib/partner-name";
import { CARDS as MERCADO_PAGO_CARDS } from "@/components/MercadoPagoBanners";
import {
  PROGRAMS as AMAZON_PROGRAMS,
  PRIME_VIDEO_CHANNELS,
  affiliateUrl as amazonAffiliateUrl,
} from "@/components/AmazonProgramsSection";
import { WHATSAPP_GROUP_URL } from "@/components/AdGridSquares";

interface VipAccountSummary {
  email: string;
  name: string;
  phone: string;
  status: VipStatus;
  createdAt: string;
  referralCode?: string;
  referredBy?: string;
}

const CATEGORIES: { value: Offer["category"]; label: string }[] = [
  { value: "tv", label: "TV" },
  { value: "monitor-projetor", label: "Monitor/Projetor" },
  { value: "celular", label: "Celular" },
  { value: "celular-usado", label: "Celular Usado/Seminovo" },
  { value: "notebook", label: "Notebook" },
  { value: "acessorios-pc", label: "Acessório de Informática" },
  { value: "eletrodomestico", label: "Eletrodoméstico" },
  { value: "beleza", label: "Beleza e Cuidados Pessoais" },
  { value: "ferramentas-utilidades", label: "Ferramentas e Utilidades" },
  { value: "smartwatch", label: "Smartwatch e Acessórios" },
  { value: "bolsas-mochilas", label: "Bolsas e Mochilas" },
  { value: "bijuterias-acessorios", label: "Bijuterias e Acessórios" },
  { value: "calcados", label: "Calçados" },
  { value: "roupas", label: "Roupas" },
  { value: "casa", label: "Casa, Cama e Banho" },
  { value: "livros", label: "Livros" },
  { value: "suplementos", label: "Suplementos e Fitness" },
  { value: "outro", label: "Outro" },
];

// Mesmos nomes que getPartnerName() devolve (ver src/lib/partner-name.ts) —
// usados pra montar um botão de "remover tudo" por parceiro no /admin.
const KNOWN_PARTNERS = ["Amazon", "Mercado Livre", "Magalu", "AliExpress", "Shopee"];

// Em qual bloco uma oferta cai na lista agrupada por parceiro lá embaixo no
// /admin — produto próprio tem bloco separado, e um link que o site não
// reconhece (nenhum dos KNOWN_PARTNERS) cai em "Outros", bem visível, pra
// não passar batido que aquele link ainda precisa ser corrigido.
function partnerGroupOf(o: Offer): string {
  if (o.isOwnProduct) return "Produto próprio";
  const partner = getPartnerName(o.affiliateUrl);
  return KNOWN_PARTNERS.includes(partner) ? partner : "Outros / link não reconhecido";
}

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Link pronto do WhatsApp pra produtos próprios (sem afiliado Amazon) — já
// vai com o nome e o preço do produto na mensagem, pra economizar digitação
// tanto do Valter quanto de quem comprou.
// Converte um ISO salvo (UTC) pro formato que o <input type="datetime-local">
// espera ("AAAA-MM-DDTHH:mm", no fuso local do navegador) — usado só pra
// pré-preencher o campo "Expira em" ao editar uma oferta que já tem prazo.
function toLocalDatetimeInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildOwnProductWhatsAppLink(title: string, priceNew: number): string {
  const text = `Oi! Vi o anúncio do "${title}" por ${formatBRL(priceNew)} no Clickbaixo e quero comprar.`;
  return `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

// Lista pronta pra divulgar nas redes do Valter (WhatsApp, Instagram,
// Facebook etc.) — junta os links do Mercado Pago (MercadoPagoBanners) e
// dos programas da Amazon (AmazonProgramsSection) numa mensagem já formatada
// pronta pra colar, sem precisar digitar nada. Só aparece no /admin, não no
// site público.
// `group` separa a lista em seções no painel (Grupo do WhatsApp / Mercado
// Pago / Amazon), em vez de uma lista única misturando tudo — a pedido do
// usuário, que achou confuso ter tudo junto.
type ShareItem = {
  key: string;
  title: string;
  url: string;
  message: string;
  // Mesma mensagem, mas pro Facebook (post na página/grupo): sem o
  // *asterisco* de negrito do WhatsApp, que lá não vira negrito nenhum —
  // só aparece o asterisco mesmo, literal, no meio do texto.
  messageFacebook: string;
  group: string;
};

const SHARE_GROUP_WHATSAPP = "Grupo do WhatsApp";
const SHARE_GROUP_MERCADO_PAGO = "Mercado Pago";
const SHARE_GROUP_AMAZON = "Amazon";

const SHARE_ITEMS: ShareItem[] = [
  {
    key: "grupo-whatsapp",
    title: "Grupo do WhatsApp — Clickbaixo",
    url: WHATSAPP_GROUP_URL,
    message: `📲 *Entra no grupo de ofertas do Clickbaixo!*\nPromoções relâmpago e cupons exclusivos direto no seu WhatsApp, 100% grátis.\n\n👉 ${WHATSAPP_GROUP_URL}`,
    messageFacebook: `📲 Entra no grupo de ofertas do Clickbaixo!\nPromoções relâmpago e cupons exclusivos direto no seu WhatsApp, 100% grátis.\n\n👉 ${WHATSAPP_GROUP_URL}`,
    group: SHARE_GROUP_WHATSAPP,
  },
  ...MERCADO_PAGO_CARDS.filter((c) => c.url).map((c) => ({
    key: `mp-${c.title}`,
    title: c.title,
    url: c.url as string,
    message: `💳 *${c.title}* (${c.discount})\n${c.description}\n\n👉 ${c.url}`,
    messageFacebook: `💳 ${c.title} (${c.discount})\n${c.description}\n\n👉 ${c.url}`,
    group: SHARE_GROUP_MERCADO_PAGO,
  })),
  ...AMAZON_PROGRAMS.map((p) => ({
    key: `amz-${p.title}`,
    title: p.title,
    url: amazonAffiliateUrl(p.url),
    message: `🛒 *${p.title}*\n${p.description}\n\n👉 ${amazonAffiliateUrl(p.url)}`,
    messageFacebook: `🛒 ${p.title}\n${p.description}\n\n👉 ${amazonAffiliateUrl(p.url)}`,
    group: SHARE_GROUP_AMAZON,
  })),
  ...PRIME_VIDEO_CHANNELS.map((ch) => ({
    key: `amz-pvc-${ch.name}`,
    title: `Prime Video Channels: ${ch.name}`,
    url: amazonAffiliateUrl(ch.url),
    message: `📺 *${ch.name} no Prime Video Channels*\nTeste grátis pra quem já é Prime.\n\n👉 ${amazonAffiliateUrl(ch.url)}`,
    messageFacebook: `📺 ${ch.name} no Prime Video Channels\nTeste grátis pra quem já é Prime.\n\n👉 ${amazonAffiliateUrl(ch.url)}`,
    group: SHARE_GROUP_AMAZON,
  })),
];

const EMPTY_FORM = {
  title: "",
  category: "outro" as Offer["category"],
  priceOld: "",
  priceNew: "",
  imageUrl: "",
  affiliateUrl: "",
  tagsInput: "",
  isOwnProduct: false,
  netPrice: "",
  expiresAt: "",
};

// Sessão do /admin guardada no sessionStorage (não no localStorage): assim
// o Valter não precisa digitar a senha de novo toda vez que atualiza a aba,
// mas também não fica "aberto pra sempre" — o sessionStorage some sozinho
// quando a aba/janela é fechada, e além disso essa sessão expira sozinha
// depois de algumas horas mesmo que a aba fique aberta o dia todo.
const ADMIN_SESSION_KEY = "clickbaixo-admin-session";
const ADMIN_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 horas

function readStoredAdminSession(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { password: string; savedAt: number };
    if (!parsed?.password || !parsed?.savedAt) return null;
    if (Date.now() - parsed.savedAt > ADMIN_SESSION_MAX_AGE_MS) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return parsed.password;
  } catch {
    return null;
  }
}

function storeAdminSession(password: string) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({ password, savedAt: Date.now() })
  );
}

function clearAdminSession() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
}

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [checkingStoredSession, setCheckingStoredSession] = useState(true);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkMsg, setBulkMsg] = useState<string | null>(null);
  // null = nenhuma remoção em massa rodando; string = nome do parceiro cujo
  // botão está processando agora (só esse botão fica desabilitado/"Removendo...").
  const [removingPartner, setRemovingPartner] = useState<string | null>(null);
  const [removePartnerMsg, setRemovePartnerMsg] = useState<string | null>(null);
  // Diagnóstico de ofertas duplicadas/não-sincronizadas (ver
  // src/lib/offers.ts -> diagnoseOffers). null = ainda não verificou nesta
  // sessão do /admin.
  const [diagnostics, setDiagnostics] = useState<OfferDiagnostic[] | null>(null);
  const [diagnosticsLoading, setDiagnosticsLoading] = useState(false);
  const [diagnosticsMsg, setDiagnosticsMsg] = useState<string | null>(null);
  const [selectedDiagnosticIds, setSelectedDiagnosticIds] = useState<Set<string>>(new Set());
  // Linhas do arquivo histórico (data/offers.json) que já foram apagadas de
  // vez do ar há algum tempo e continuam escritas lá à toa — só pra
  // conferir e mandar limpar o arquivo. Não afeta o site ao vivo.
  const [ghostFileEntries, setGhostFileEntries] = useState<{ id: string; title: string }[] | null>(
    null
  );
  const [purgingDiagnostics, setPurgingDiagnostics] = useState(false);
  const [syncingCategories, setSyncingCategories] = useState(false);
  const [syncCategoriesMsg, setSyncCategoriesMsg] = useState<string | null>(null);
  const [downloadingCatalog, setDownloadingCatalog] = useState(false);
  const [catalogMsg, setCatalogMsg] = useState<string | null>(null);
  const [cachingImages, setCachingImages] = useState(false);
  const [cacheImagensMsg, setCacheImagensMsg] = useState<string | null>(null);
  const [imageFailures, setImageFailures] = useState<
    { title: string; reason: string; imageUrl: string }[]
  >([]);
  const [manualUploadStatus, setManualUploadStatus] = useState<
    Record<string, "enviando" | "ok" | "erro">
  >({});
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [report, setReport] = useState<PeriodReport | null>(null);
  const [reportDays, setReportDays] = useState<15 | 30>(15);
  const [reportLoading, setReportLoading] = useState(false);
  // Abas do painel — antes era tudo numa rolagem só, muito comprida. Cada
  // aba guarda as seções que já existiam, só reorganizadas; nenhuma delas
  // mudou por dentro.
  const [activeTab, setActiveTab] = useState<
    "ofertas" | "estatisticas" | "divulgacao" | "vip" | "parceiros" | "marketplace" | "vitrine"
  >("ofertas");
  // Auditoria de parceiros: links salvos pros painéis de afiliado/anúncio
  // (Amazon, Mercado Livre, AliExpress, Adsterra...) e o histórico do que
  // o Valter anota depois de conferir cada um. Ver src/lib/affiliate-links.ts.
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLink[]>([]);
  const [auditEntries, setAuditEntries] = useState<AffiliateAuditEntry[]>([]);
  const [newLinkStore, setNewLinkStore] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [auditForm, setAuditForm] = useState({
    store: "",
    date: new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }),
    clicks: "",
    orders: "",
    earnings: "",
    notes: "",
  });
  // Vitrine digital: banners pra rodar em tela cheia numa Smart TV/monitor
  // em pontos físicos (loja, parceiros), intercalados com anúncio da
  // Adsterra. Ver src/lib/vitrine.ts e src/app/vitrine/VitrineDisplay.tsx.
  const [vitrineBanners, setVitrineBanners] = useState<VitrineBanner[]>([]);
  const [newBannerTitle, setNewBannerTitle] = useState("");
  const [newBannerImageUrl, setNewBannerImageUrl] = useState("");
  const [newBannerLinkUrl, setNewBannerLinkUrl] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  // Acordeão da lista de ofertas lá embaixo: só um setor (parceiro) aberto
  // por vez, e dentro dele só uma oferta com a prévia expandida por vez —
  // assim não precisa mais ficar descendo a página procurando.
  const [openOfferGroup, setOpenOfferGroup] = useState<string | null>(null);
  const [expandedOfferId, setExpandedOfferId] = useState<string | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[] | null>(null);
  const [pushTitle, setPushTitle] = useState("Promoção relâmpago! ⚡");
  const [pushBody, setPushBody] = useState("");
  const [pushUrl, setPushUrl] = useState("/");
  const [pushCategory, setPushCategory] = useState<"" | Offer["category"]>("");
  const [pushAudience, setPushAudience] = useState<"all" | "vip" | "geral">("all");
  const [pushSending, setPushSending] = useState(false);
  const [pushResult, setPushResult] = useState<string | null>(null);
  const [vipAccounts, setVipAccounts] = useState<VipAccountSummary[] | null>(null);
  const [vipSearchRequests, setVipSearchRequests] = useState<VipSearchRequest[] | null>(null);
  const [vipReferralRewards, setVipReferralRewards] = useState<VipReferralReward[] | null>(null);
  const [vipAdChecks, setVipAdChecks] = useState<VipAdCheck[] | null>(null);

  // Parceiros/indicadores externos (ver src/lib/partners.ts).
  const [partners, setPartners] = useState<Partner[] | null>(null);
  const [partnerClicks, setPartnerClicks] = useState<Record<string, PartnerClickBreakdown[]>>({});
  const [partnerSales, setPartnerSales] = useState<PartnerSale[] | null>(null);
  const [commissionPercent, setCommissionPercent] = useState<number>(4);
  const [commissionInput, setCommissionInput] = useState("4");
  const [ownProductCommissionPercent, setOwnProductCommissionPercent] = useState<number>(15);
  const [ownProductCommissionInput, setOwnProductCommissionInput] = useState("15");
  const [newPartner, setNewPartner] = useState({ name: "", contact: "" });
  const [partnerSaving, setPartnerSaving] = useState(false);
  const [partnerError, setPartnerError] = useState<string | null>(null);
  const [saleForm, setSaleForm] = useState<{
    partnerId: string;
    offerId: string;
    saleValue: string;
    notes: string;
  }>({ partnerId: "", offerId: "", saleValue: "", notes: "" });
  const [saleSaving, setSaleSaving] = useState(false);
  const [saleError, setSaleError] = useState<string | null>(null);

  // Marketplace de vendedores terceiros (ver src/lib/marketplace.ts) — fila
  // de aprovação de cadastro. Produtos e split de pagamento entram depois.
  const [sellers, setSellers] = useState<Seller[] | null>(null);
  const [sellerActionId, setSellerActionId] = useState<string | null>(null);
  const [marketplaceProducts, setMarketplaceProducts] = useState<MarketplaceProduct[] | null>(null);
  const [marketplaceCommissionPercent, setMarketplaceCommissionPercent] = useState<number>(12);
  const [marketplaceCommissionInput, setMarketplaceCommissionInput] = useState("12");
  const [productActionId, setProductActionId] = useState<string | null>(null);
  const [marketplaceOrders, setMarketplaceOrders] = useState<MarketplaceOrder[] | null>(null);
  const [orderActionId, setOrderActionId] = useState<string | null>(null);

  // Ao carregar a página, verifica se já existe uma sessão salva (ver
  // ADMIN_SESSION_KEY acima). Se tiver, confirma com o servidor que a senha
  // ainda é válida (ex.: caso tenha sido trocada na Vercel) antes de liberar
  // o painel sem pedir a senha de novo.
  useEffect(() => {
    const stored = readStoredAdminSession();
    if (!stored) {
      setCheckingStoredSession(false);
      return;
    }
    fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: stored }),
    })
      .then((res) => {
        if (res.ok) {
          setAdminPassword(stored);
          setUnlocked(true);
        } else {
          clearAdminSession();
        }
      })
      .catch(() => {
        // Sem internet/erro de rede: mantém a sessão guardada e deixa a
        // pessoa tentar de novo manualmente, em vez de apagar o que já tinha.
      })
      .finally(() => setCheckingStoredSession(false));
  }, []);

  // Lê os dados vindos do bookmarklet (?prefill=1&title=...&imageUrl=...&
  // priceNew=...&priceOld=...&affiliateUrl=...) e já preenche o formulário.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("prefill") !== "1") return;
    setForm({
      title: params.get("title") ?? "",
      category: "outro",
      priceOld: params.get("priceOld") ?? "",
      priceNew: params.get("priceNew") ?? "",
      imageUrl: params.get("imageUrl") ?? "",
      affiliateUrl: params.get("affiliateUrl") ?? "",
      tagsInput: "",
      isOwnProduct: false,
      netPrice: "",
      expiresAt: "",
    });
    setPrefilled(true);
  }, []);

  async function loadOffers() {
    const res = await fetch("/api/offers");
    const data = await res.json();
    setOffers(data);
  }

  async function loadStats() {
    const res = await fetch("/api/stats", {
      headers: { "x-admin-password": adminPassword },
    });
    if (!res.ok) return;
    const data = await res.json();
    setStats(data);
  }

  async function loadReport(days: 15 | 30) {
    setReportDays(days);
    setReportLoading(true);
    try {
      const res = await fetch(`/api/stats/report?days=${days}`, {
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) return;
      const data = await res.json();
      setReport(data);
    } finally {
      setReportLoading(false);
    }
  }

  async function loadAffiliateLinks() {
    const res = await fetch("/api/admin/affiliate-links", {
      headers: { "x-admin-password": adminPassword },
    });
    if (!res.ok) return;
    const data = await res.json();
    setAffiliateLinks(data.links ?? []);
    setAuditEntries(data.audit ?? []);
  }

  async function handleAddAffiliateLink() {
    if (!newLinkStore.trim() || !newLinkUrl.trim()) return;
    await fetch("/api/admin/affiliate-links", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "add-link", store: newLinkStore.trim(), url: newLinkUrl.trim() }),
    });
    setNewLinkStore("");
    setNewLinkUrl("");
    await loadAffiliateLinks();
  }

  async function handleDeleteAffiliateLink(id: string) {
    await fetch("/api/admin/affiliate-links", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ linkId: id }),
    });
    await loadAffiliateLinks();
  }

  async function handleAddAuditEntry() {
    if (!auditForm.store.trim() || !auditForm.date) return;
    await fetch("/api/admin/affiliate-links", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "add-audit", ...auditForm, store: auditForm.store.trim() }),
    });
    setAuditForm((f) => ({ ...f, clicks: "", orders: "", earnings: "", notes: "" }));
    await loadAffiliateLinks();
  }

  async function handleDeleteAuditEntry(id: string) {
    await fetch("/api/admin/affiliate-links", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ auditId: id }),
    });
    await loadAffiliateLinks();
  }

  async function loadVitrineBanners() {
    const res = await fetch("/api/admin/vitrine", {
      headers: { "x-admin-password": adminPassword },
    });
    if (!res.ok) return;
    const data = await res.json();
    setVitrineBanners(data.banners ?? []);
  }

  async function handleAddVitrineBanner() {
    if (!newBannerTitle.trim() || !newBannerImageUrl.trim()) return;
    await fetch("/api/admin/vitrine", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({
        action: "add",
        title: newBannerTitle.trim(),
        imageUrl: newBannerImageUrl.trim(),
        linkUrl: newBannerLinkUrl.trim(),
      }),
    });
    setNewBannerTitle("");
    setNewBannerImageUrl("");
    setNewBannerLinkUrl("");
    await loadVitrineBanners();
  }

  async function handleToggleVitrineBanner(id: string, enabled: boolean) {
    await fetch("/api/admin/vitrine", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "toggle", id, enabled }),
    });
    await loadVitrineBanners();
  }

  async function handleReorderVitrineBanner(id: string, direction: "up" | "down") {
    await fetch("/api/admin/vitrine", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "reorder", id, direction }),
    });
    await loadVitrineBanners();
  }

  async function handleDeleteVitrineBanner(id: string) {
    await fetch("/api/admin/vitrine", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ id }),
    });
    await loadVitrineBanners();
  }

  async function loadSubscribers() {
    const res = await fetch("/api/subscribers", {
      headers: { "x-admin-password": adminPassword },
    });
    if (!res.ok) return;
    const data = await res.json();
    setSubscribers(data);
  }

  function exportSubscribersCsv() {
    if (!subscribers || subscribers.length === 0) return;
    const header = "email,whatsapp,cadastrado_em";
    const rows = subscribers.map(
      (s) => `${s.email ?? ""},${s.whatsapp ?? ""},${s.createdAt}`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clickbaixo-interessados-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function loadVip() {
    const res = await fetch("/api/admin/vip", { headers: { "x-admin-password": adminPassword } });
    if (!res.ok) return;
    const data = await res.json();
    setVipAccounts(data.accounts);
    setVipSearchRequests(data.searchRequests);
    setVipReferralRewards(data.referralRewards);
    setVipAdChecks(data.adChecks);
  }

  async function handleResolveSearchRequest(id: string) {
    await fetch("/api/admin/vip", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ id, kind: "busca" }),
    });
    await loadVip();
  }

  async function handleReviewAdCheck(id: string) {
    await fetch("/api/admin/vip", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ id, kind: "adcheck" }),
    });
    await loadVip();
  }

  async function loadPartners() {
    const res = await fetch("/api/admin/partners", { headers: { "x-admin-password": adminPassword } });
    if (!res.ok) return;
    const data = await res.json();
    setPartners(data.partners);
    setPartnerClicks(data.clicks ?? {});
    setPartnerSales(data.sales);
    setCommissionPercent(data.commissionPercent);
    setCommissionInput(String(data.commissionPercent));
    setOwnProductCommissionPercent(data.ownProductCommissionPercent);
    setOwnProductCommissionInput(String(data.ownProductCommissionPercent));
  }

  async function handleCreatePartner(e: React.FormEvent) {
    e.preventDefault();
    setPartnerSaving(true);
    setPartnerError(null);
    try {
      const res = await fetch("/api/admin/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ action: "create-partner", ...newPartner }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPartnerError(data.error ?? "Não deu pra cadastrar o parceiro.");
        return;
      }
      setNewPartner({ name: "", contact: "" });
      await loadPartners();
    } catch {
      setPartnerError("Não deu pra cadastrar o parceiro agora.");
    } finally {
      setPartnerSaving(false);
    }
  }

  async function handleTogglePartnerActive(id: string, active: boolean) {
    await fetch("/api/admin/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "toggle-active", id, active }),
    });
    await loadPartners();
  }

  async function handleSaveCommissionPercent() {
    const percent = Number(commissionInput.replace(",", "."));
    if (!Number.isFinite(percent) || percent < 0) return;
    await fetch("/api/admin/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "set-commission-percent", percent }),
    });
    await loadPartners();
  }

  async function handleSaveOwnProductCommissionPercent() {
    const percent = Number(ownProductCommissionInput.replace(",", "."));
    if (!Number.isFinite(percent) || percent < 0) return;
    await fetch("/api/admin/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "set-own-product-commission-percent", percent }),
    });
    await loadPartners();
  }

  // Feedback visual (ex.: "Copiado ✓" por 1.5s) pros vários botões de
  // "copiar link" do painel — sem isso, quem clica não sabe se funcionou e
  // pode acabar clicando de novo sem necessidade. `copiedKey` guarda qual
  // botão específico foi copiado por último (cada chamador passa uma chave
  // única, já que tem vários botões parecidos na mesma tela).
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  function copyWithFeedback(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
  }

  function copyPartnerLink(partnerId: string, offerId: string) {
    if (!offerId) return;
    const link = `https://clickbaixo.com.br/oferta/${offerId}?p=${partnerId}`;
    copyWithFeedback(`partner-link-${partnerId}-${offerId}`, link);
  }

  function copyPartnerPrimeLink(partnerId: string) {
    const link = `https://clickbaixo.com.br/ir/prime?p=${partnerId}`;
    copyWithFeedback(`partner-prime-${partnerId}`, link);
  }

  async function handleRegisterSale(e: React.FormEvent) {
    e.preventDefault();
    const offer = offers.find((o) => o.id === saleForm.offerId);
    const saleValue = Number(saleForm.saleValue.replace(",", "."));
    if (!saleForm.partnerId || !offer || !Number.isFinite(saleValue) || saleValue <= 0) {
      setSaleError("Escolha o parceiro, a oferta e um valor de venda válido.");
      return;
    }
    setSaleSaving(true);
    setSaleError(null);
    try {
      const res = await fetch("/api/admin/partners", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({
          action: "register-sale",
          partnerId: saleForm.partnerId,
          offerId: offer.id,
          offerTitle: offer.title,
          saleValue,
          notes: saleForm.notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaleError(data.error ?? "Não deu pra registrar a venda.");
        return;
      }
      setSaleForm({ partnerId: saleForm.partnerId, offerId: "", saleValue: "", notes: "" });
      await loadPartners();
    } catch {
      setSaleError("Não deu pra registrar a venda agora.");
    } finally {
      setSaleSaving(false);
    }
  }

  async function loadSellers() {
    const res = await fetch("/api/admin/marketplace", { headers: { "x-admin-password": adminPassword } });
    if (!res.ok) return;
    const data = await res.json();
    setSellers(data.sellers);
  }

  async function handleSellerAction(id: string, action: "approve" | "reject") {
    setSellerActionId(id);
    try {
      await fetch("/api/admin/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ action, id }),
      });
      await loadSellers();
    } finally {
      setSellerActionId(null);
    }
  }

  function copyProductFormLink(sellerId: string) {
    const link = `https://clickbaixo.com.br/marketplace/vender/produtos?seller=${sellerId}`;
    copyWithFeedback(`seller-products-${sellerId}`, link);
  }

  function copySellerOrdersLink(sellerId: string) {
    const link = `https://clickbaixo.com.br/marketplace/vender/pedidos?seller=${sellerId}`;
    copyWithFeedback(`seller-orders-${sellerId}`, link);
  }

  async function loadMarketplaceProducts() {
    const res = await fetch("/api/admin/marketplace/products", {
      headers: { "x-admin-password": adminPassword },
    });
    if (!res.ok) return;
    const data = await res.json();
    setMarketplaceProducts(data.products);
    setMarketplaceCommissionPercent(data.commissionPercent);
    setMarketplaceCommissionInput(String(data.commissionPercent));
  }

  async function handleProductAction(id: string, action: "approve" | "reject") {
    setProductActionId(id);
    try {
      await fetch("/api/admin/marketplace/products", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ action, id }),
      });
      await loadMarketplaceProducts();
    } finally {
      setProductActionId(null);
    }
  }

  async function handleSaveMarketplaceCommissionPercent() {
    const percent = Number(marketplaceCommissionInput.replace(",", "."));
    if (!Number.isFinite(percent) || percent < 0) return;
    await fetch("/api/admin/marketplace/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ action: "set-commission-percent", percent }),
    });
    await loadMarketplaceProducts();
  }

  async function loadMarketplaceOrders() {
    const res = await fetch("/api/admin/marketplace/orders", {
      headers: { "x-admin-password": adminPassword },
    });
    if (!res.ok) return;
    const data = await res.json();
    setMarketplaceOrders(data.orders);
  }

  async function handleOrderAction(id: string, action: "confirm-delivery" | "confirm-payout") {
    setOrderActionId(id);
    try {
      await fetch("/api/admin/marketplace/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ action, id }),
      });
      await loadMarketplaceOrders();
    } finally {
      setOrderActionId(null);
    }
  }

  useEffect(() => {
    if (unlocked) {
      loadOffers();
      loadStats();
      loadReport(15);
      loadAffiliateLinks();
      loadVitrineBanners();
      loadSubscribers();
      loadVip();
      loadPartners();
      loadSellers();
      loadMarketplaceProducts();
      loadMarketplaceOrders();
    }
  }, [unlocked]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setUnlocking(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Senha incorreta");
      }
      setAdminPassword(passwordInput);
      setUnlocked(true);
      storeAdminSession(passwordInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Senha incorreta");
    } finally {
      setUnlocking(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editingId ? `/api/offers/${editingId}` : "/api/offers";
      const method = editingId ? "PUT" : "POST";
      const priceNewNum = Number(form.priceNew);
      const affiliateUrl = form.isOwnProduct
        ? buildOwnProductWhatsAppLink(form.title, priceNewNum)
        : form.affiliateUrl;
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          ...form,
          affiliateUrl,
          priceOld: form.priceOld ? Number(form.priceOld) : null,
          priceNew: priceNewNum,
          netPrice: form.isOwnProduct && form.netPrice ? Number(form.netPrice) : undefined,
          // input type="datetime-local" devolve "AAAA-MM-DDTHH:mm" no fuso
          // local do navegador — new Date() já interpreta isso como hora
          // local e converte certo pra ISO/UTC ao gravar.
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
          tags: form.tagsInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao salvar");
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadOffers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(offer: Offer) {
    setForm({
      title: offer.title,
      category: offer.category,
      priceOld: offer.priceOld != null ? String(offer.priceOld) : "",
      priceNew: String(offer.priceNew),
      imageUrl: offer.imageUrl,
      affiliateUrl: offer.affiliateUrl,
      tagsInput: (offer.tags ?? []).join(", "),
      isOwnProduct: Boolean(offer.isOwnProduct),
      netPrice: offer.netPrice != null ? String(offer.netPrice) : "",
      expiresAt: offer.expiresAt ? toLocalDatetimeInputValue(offer.expiresAt) : "",
    });
    setEditingId(offer.id);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError(null);
  }

  async function handleBulkImport() {
    setBulkSaving(true);
    setBulkError(null);
    setBulkMsg(null);
    try {
      const parsed = JSON.parse(bulkText);
      const res = await fetch("/api/offers/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao importar");
      }
      const created = await res.json();
      setBulkMsg(`${created.length} oferta(s) importada(s) com sucesso.`);
      setBulkText("");
      await loadOffers();
    } catch (err) {
      setBulkError(
        err instanceof Error
          ? err.message
          : "Bloco inválido — confira se é um JSON de lista"
      );
    } finally {
      setBulkSaving(false);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Remover "${title}" permanentemente? Essa ação não pode ser desfeita.`)) {
      return;
    }
    await fetch(`/api/offers/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": adminPassword },
    });
    await loadOffers();
  }

  // Remove de uma vez todas as ofertas afiliadas de um parceiro específico
  // (ex.: limpar tudo do Mercado Livre pra recadastrar com os links certos,
  // em vez de clicar "Remover" oferta por oferta). Não mexe em produto
  // próprio nem em item do marketplace de terceiros — só olha o link de
  // afiliado de verdade.
  async function handleDeleteAllFromPartner(partnerName: string) {
    const toRemove = offers.filter(
      (o) =>
        !o.isOwnProduct &&
        !o.marketplaceProductId &&
        getPartnerName(o.affiliateUrl) === partnerName
    );

    if (toRemove.length === 0) {
      setRemovePartnerMsg(`Nenhuma oferta do ${partnerName} encontrada.`);
      return;
    }

    if (
      !window.confirm(
        `Remover permanentemente ${toRemove.length} oferta(s) do ${partnerName}? Essa ação não pode ser desfeita.`
      )
    ) {
      return;
    }

    setRemovingPartner(partnerName);
    setRemovePartnerMsg(null);
    try {
      let okCount = 0;
      for (const offer of toRemove) {
        const res = await fetch(`/api/offers/${offer.id}`, {
          method: "DELETE",
          headers: { "x-admin-password": adminPassword },
        });
        if (res.ok) okCount++;
      }
      await loadOffers();
      setRemovePartnerMsg(
        `${okCount} de ${toRemove.length} oferta(s) do ${partnerName} removida(s).`
      );
    } finally {
      setRemovingPartner(null);
    }
  }

  // Checa ofertas duplicadas (mesmo título cadastrado mais de uma vez) ou
  // "fantasmas" (no arquivo local, mas que nunca apareceram de verdade no
  // site). Já marca tudo pra excluir por padrão — o admin só desmarca o
  // que quiser manter.
  async function handleCheckDiagnostics() {
    setDiagnosticsLoading(true);
    setDiagnosticsMsg(null);
    try {
      const res = await fetch("/api/admin/diagnostics", {
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) {
        setDiagnosticsMsg("Não consegui verificar agora. Tenta de novo.");
        return;
      }
      const data = await res.json();
      const problems: OfferDiagnostic[] = data.problems ?? [];
      setDiagnostics(problems);
      setSelectedDiagnosticIds(new Set(problems.map((p) => p.id)));
      setGhostFileEntries(data.deletedFileEntries ?? []);
      setDiagnosticsMsg(
        problems.length === 0
          ? "Nenhum problema encontrado — tudo certo."
          : null
      );
    } finally {
      setDiagnosticsLoading(false);
    }
  }

  function toggleDiagnosticSelected(id: string) {
    setSelectedDiagnosticIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handlePurgeSelectedDiagnostics() {
    if (selectedDiagnosticIds.size === 0) return;
    if (
      !window.confirm(
        `Excluir ${selectedDiagnosticIds.size} oferta(s) selecionada(s)? Essa ação não pode ser desfeita.`
      )
    ) {
      return;
    }
    setPurgingDiagnostics(true);
    try {
      const res = await fetch("/api/admin/diagnostics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({ ids: Array.from(selectedDiagnosticIds) }),
      });
      if (!res.ok) {
        setDiagnosticsMsg("Não consegui excluir agora. Tenta de novo.");
        return;
      }
      await loadOffers();
      await handleCheckDiagnostics();
    } finally {
      setPurgingDiagnostics(false);
    }
  }

  // Corrige, no site ao vivo, a categoria e/ou as tags de ofertas que já
  // estavam sincronizadas e tiveram um desses dois campos mudado só em
  // data/offers.json (ex.: marcar uma oferta antiga como "natal" direto no
  // arquivo) — sem isso essas mudanças ficam "entaladas": salvas no
  // arquivo, mas nunca aparecem no site, porque a sincronização normal só
  // traz ofertas NOVAS. Esse botão força a atualização desses dois campos
  // no Redis pra bater com o arquivo, sem precisar editar cada oferta uma
  // por uma no painel.
  async function handleSyncCategories() {
    setSyncingCategories(true);
    setSyncCategoriesMsg(null);
    try {
      const res = await fetch("/api/admin/sync-pendencias", {
        method: "POST",
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) {
        setSyncCategoriesMsg("Não consegui sincronizar agora. Tenta de novo.");
        return;
      }
      const data = await res.json();
      const changes: { id: string; title: string; field: "category" | "tags"; from: string; to: string }[] =
        data.changes ?? [];
      setSyncCategoriesMsg(
        changes.length === 0
          ? "Nada pendente — categoria e tags já batem com o arquivo em todas as ofertas."
          : `${changes.length} correção(ões) aplicada(s): ${changes
              .map((c) => `"${c.title}" — ${c.field === "category" ? "categoria" : "tags"}: ${c.from} → ${c.to}`)
              .join("; ")}`
      );
      if (changes.length > 0) {
        await loadOffers();
      }
    } finally {
      setSyncingCategories(false);
    }
  }

  // Baixa o catálogo físico em PDF (capa + todos os produtos ativos,
  // agrupados por categoria, com QR code em cada um levando direto pra
  // página da oferta — pra imprimir e dar pra quem prefere ver em papel em
  // vez de abrir o site no celular). Gerado no servidor a partir do que
  // está no ar agora, então vem sempre com preço/produto atualizado; o
  // servidor guarda o resultado por um tempo (ver src/app/api/admin/
  // catalogo/route.ts) pra não precisar remontar tudo a cada clique.
  async function handleDownloadCatalog(
    comFotos: boolean,
    formato: "normal" | "livreto" = "normal",
    lado: "ambos" | "frente" | "verso" = "ambos"
  ) {
    setDownloadingCatalog(true);
    setCatalogMsg(
      lado === "frente"
        ? "Montando o PASSO 1 (só as frentes)..."
        : lado === "verso"
          ? "Montando o PASSO 2 (só os versos)..."
          : formato === "livreto"
            ? "Montando o livreto pra imprimir (pode levar um pouco, baixando a foto de cada produto)..."
            : comFotos
              ? "Montando o catálogo com fotos (pode levar um pouco, baixando a imagem de cada produto)..."
              : "Montando o catálogo sem fotos (bem mais rápido)..."
    );
    try {
      const params = new URLSearchParams();
      if (!comFotos) params.set("fotos", "0");
      if (formato === "livreto") params.set("formato", "livreto");
      if (lado !== "ambos") params.set("lado", lado);
      const qs = params.toString();
      const res = await fetch(`/api/admin/catalogo${qs ? `?${qs}` : ""}`, {
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) {
        setCatalogMsg(
          formato === "livreto"
            ? "Não consegui gerar o livreto agora (pode ser muita coisa pro servidor montar de uma vez). Tenta de novo em alguns minutos."
            : comFotos
              ? "Não consegui gerar o catálogo com fotos agora (pode ser muita coisa pro servidor montar de uma vez). Tenta a versão sem fotos, ou de novo em alguns minutos."
              : "Não consegui gerar o catálogo agora. Tenta de novo em alguns minutos."
        );
        return;
      }
      // Quantas fotos vieram de verdade — só existe quando o PDF foi gerado
      // na hora (não veio do cache). Avisa o usuário quando muita coisa
      // falhou, em vez de deixar ele descobrir sozinho olhando o PDF.
      const fotosHeader = res.headers.get("x-catalogo-fotos");
      let fotosAviso = "";
      if (comFotos && fotosHeader) {
        const [okStr, totalStr] = fotosHeader.split("/");
        const ok = Number(okStr);
        const total = Number(totalStr);
        if (Number.isFinite(ok) && Number.isFinite(total) && total > 0) {
          fotosAviso =
            ok === total
              ? ` (${ok} de ${total} fotos carregaram.)`
              : ` (Só ${ok} de ${total} fotos carregaram — os parceiros às vezes bloqueiam o download automático; os produtos sem foto ficam com um quadro "foto indisponível" no PDF.)`;
        }
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const sufixo =
        lado === "frente"
          ? "-livreto-PASSO-1-frentes"
          : lado === "verso"
            ? "-livreto-PASSO-2-versos"
            : formato === "livreto"
              ? "-livreto"
              : comFotos
                ? ""
                : "-sem-fotos";
      a.download = `clickbaixo-catalogo-${new Date().toISOString().slice(0, 10)}${sufixo}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setCatalogMsg(
        (lado === "frente"
          ? "PASSO 1 baixado — imprima TODAS as folhas desse arquivo, uma atrás da outra, sem mexer na ordem que sair da impressora. Depois pega a pilha inteira (sem embaralhar) e baixa o PASSO 2."
          : lado === "verso"
            ? "PASSO 2 baixado — pega a pilha de folhas do PASSO 1 exatamente como saiu da impressora, vira a pilha inteira de uma vez só (sem separar as folhas) e coloca de volta na bandeja. Imprima esse arquivo por cima — faz o teste com só a 1ª folha antes de mandar tudo, pra conferir se o verso saiu certinho."
            : formato === "livreto"
              ? "Livreto baixado — imprima frente e verso, na ordem normal (sem opção especial de impressora), dobre tudo ao meio e grampeie na dobra."
              : "Catálogo baixado — já pode imprimir.") + fotosAviso
      );
    } catch {
      setCatalogMsg("Não consegui gerar o catálogo agora. Tenta de novo em alguns minutos.");
    } finally {
      setDownloadingCatalog(false);
    }
  }

  async function handleCacheImagens() {
    setCachingImages(true);
    setCacheImagensMsg("Guardando as fotos dos produtos, aguenta aí...");
    try {
      let cursor = 0;
      let total = 0;
      let okTotal = 0;
      let processedTotal = 0;
      const allFailures: { title: string; reason: string; imageUrl: string }[] = [];
      for (;;) {
        const res = await fetch(`/api/admin/cache-imagens?cursor=${cursor}`, {
          headers: { "x-admin-password": adminPassword },
        });
        if (!res.ok) {
          setCacheImagensMsg(
            "Não consegui guardar as fotos agora. Tenta de novo em alguns minutos."
          );
          return;
        }
        const data: {
          total: number;
          processed: number;
          ok: number;
          nextCursor: number;
          done: boolean;
          failures?: { title: string; reason: string; imageUrl: string }[];
        } = await res.json();
        total = data.total;
        okTotal += data.ok;
        processedTotal += data.processed;
        cursor = data.nextCursor;
        if (data.failures) allFailures.push(...data.failures);
        setCacheImagensMsg(`Guardando fotos: ${Math.min(processedTotal, total)} de ${total}...`);
        if (data.done) break;
      }
      setImageFailures(allFailures);
      setCacheImagensMsg(
        total === 0
          ? "Não tem produto com foto pra guardar."
          : okTotal === total
            ? `Pronto — as ${total} fotos estão guardadas. Agora é só baixar o catálogo ou o livreto.`
            : `Pronto — ${okTotal} de ${total} fotos guardadas. As ${allFailures.length} que faltaram estão listadas abaixo — pode mandar a foto de cada uma na mão.`
      );
    } catch {
      setCacheImagensMsg("Não consegui guardar as fotos agora. Tenta de novo em alguns minutos.");
    } finally {
      setCachingImages(false);
    }
  }

  async function handleManualImageUpload(imageUrl: string, file: File) {
    setManualUploadStatus((prev) => ({ ...prev, [imageUrl]: "enviando" }));
    try {
      const form = new FormData();
      form.set("imageUrl", imageUrl);
      form.set("file", file);
      const res = await fetch("/api/admin/cache-imagem-manual", {
        method: "POST",
        headers: { "x-admin-password": adminPassword },
        body: form,
      });
      if (!res.ok) {
        setManualUploadStatus((prev) => ({ ...prev, [imageUrl]: "erro" }));
        return;
      }
      setManualUploadStatus((prev) => ({ ...prev, [imageUrl]: "ok" }));
      setImageFailures((prev) => prev.filter((f) => f.imageUrl !== imageUrl));
    } catch {
      setManualUploadStatus((prev) => ({ ...prev, [imageUrl]: "erro" }));
    }
  }

  async function handleSendPush() {
    if (!pushBody.trim()) {
      setPushResult("Escreva o texto do aviso antes de enviar.");
      return;
    }
    setPushSending(true);
    setPushResult(null);
    try {
      const res = await fetch("/api/push/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          title: pushTitle,
          body: pushBody,
          url: pushUrl || "/",
          category: pushCategory || undefined,
          audience: pushAudience,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPushResult(data.error || "Erro ao enviar notificações.");
      } else {
        const quem =
          pushAudience === "vip"
            ? "assinantes VIP"
            : pushAudience === "geral"
              ? "inscritos não-VIP"
              : pushCategory
                ? `interessados em ${pushCategory}`
                : "inscritos";
        setPushResult(`Enviado para ${data.sent} de ${data.total} ${quem} (de ${data.totalAll} no total).`);
      }
    } catch {
      setPushResult("Erro de rede ao enviar notificações.");
    } finally {
      setPushSending(false);
    }
  }

  function handleLogout() {
    clearAdminSession();
    setAdminPassword("");
    setPasswordInput("");
    setUnlocked(false);
  }

  // Enquanto confere se já existe uma sessão salva (ver useEffect acima),
  // não mostra nem o formulário de senha nem o painel — evita o "flash" de
  // pedir senha de novo pra depois destravar sozinho um instante depois.
  if (checkingStoredSession) {
    return <div className="admin-shell flex-1" />;
  }

  if (!unlocked) {
    return (
      <div className="admin-shell flex flex-1 items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="offer-card w-full max-w-sm rounded-xl p-6 flex flex-col gap-4"
        >
          <h1 className="text-xl font-semibold text-[#16181b]">Painel Clickbaixo</h1>
          <input
            type="password"
            placeholder="Senha de admin"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] outline-none focus:border-[var(--theme-primary)]"
          />
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={unlocking}
            className="btn-primary rounded-lg px-4 py-2 font-medium disabled:opacity-60"
          >
            {unlocking ? "Verificando..." : "Entrar"}
          </button>
        </form>
      </div>
    );
  }

  // Ofertas com prazo (expiresAt) já vencido ou perto de vencer (próximas
  // 48h) — card "Ofertas expirando" no topo da aba Ofertas, pra revisar
  // rápido sem precisar vasculhar a lista grande procurando o selo
  // "Expirada" item por item. A maioria das ofertas não tem prazo (campo
  // opcional, só usado em promoção relâmpago) — nesse caso essas listas
  // ficam vazias, o que é o normal, não um bug.
  const EXPIRING_SOON_WINDOW_MS = 48 * 60 * 60 * 1000;
  const offersWithExpiry = offers
    .filter((o) => Boolean(o.expiresAt))
    .sort((a, b) => new Date(a.expiresAt!).getTime() - new Date(b.expiresAt!).getTime());
  const expiredOffers = offersWithExpiry.filter((o) => isOfferExpired(o));
  const expiringSoonOffers = offersWithExpiry.filter(
    (o) =>
      !isOfferExpired(o) &&
      new Date(o.expiresAt!).getTime() - Date.now() <= EXPIRING_SOON_WINDOW_MS
  );

  // Agrupa a lista de ofertas por parceiro (Amazon, Mercado Livre, Magalu,
  // AliExpress, Shopee, produto próprio e "Outros" pra link não reconhecido),
  // cada um com seu bloco e contagem, em vez de uma lista única gigante.
  const offerGroups = [...KNOWN_PARTNERS, "Produto próprio", "Outros / link não reconhecido"]
    .map((name) => ({ name, items: offers.filter((o) => partnerGroupOf(o) === name) }))
    .filter((group) => group.items.length > 0);

  // Mesma lógica do offerGroups acima, mas pro bloco "Compartilhar
  // promoções": separa por seção (Grupo do WhatsApp / Mercado Pago / Amazon)
  // em vez de uma lista única misturando tudo.
  const shareGroups = [SHARE_GROUP_WHATSAPP, SHARE_GROUP_MERCADO_PAGO, SHARE_GROUP_AMAZON]
    .map((name) => ({ name, items: SHARE_ITEMS.filter((i) => i.group === name) }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="admin-shell flex-1 p-6">
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-white">Painel de ofertas</h1>
        <button
          onClick={handleLogout}
          className="text-xs font-semibold text-white/80 hover:text-white border border-white/25 hover:border-white/40 rounded-lg px-3 py-1.5"
        >
          Sair
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mb-2">
        {(
          [
            { key: "ofertas", label: "Ofertas" },
            { key: "estatisticas", label: "Estatísticas" },
            { key: "divulgacao", label: "Divulgação" },
            { key: "vip", label: "VIP" },
            { key: "parceiros", label: "Parceiros" },
            { key: "marketplace", label: "Marketplace" },
            { key: "vitrine", label: "Vitrine" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`shrink-0 text-sm font-semibold rounded-lg px-4 py-2 whitespace-nowrap ${
              activeTab === tab.key
                ? "bg-[var(--theme-primary)] text-white"
                : "bg-white/10 text-white/80 hover:bg-white/15"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={activeTab === "estatisticas" ? "flex flex-col gap-8" : "hidden"}>
      <div className="offer-card rounded-xl p-5 flex flex-col gap-2">
        <h2 className="text-[#16181b] font-semibold">👀 Visitar o site sem contar na métrica</h2>
        <p className="text-[#16181b]/92 text-xs leading-relaxed">
          Pra você (ou qualquer outra pessoa do time) entrar no site pra conferir,
          corrigir ou testar alguma coisa sem essa visita e esses cliques contarem
          nas estatísticas abaixo: abra o site por esse link uma vez, nesse
          navegador. Depois disso, enquanto não apagar os cookies desse navegador,
          pode navegar o site inteiro à vontade — nada do que você fizer entra na
          métrica.
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => copyWithFeedback("staff-mode-link", "https://clickbaixo.com.br/?equipe=1")}
            className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 rounded-lg px-3 py-1.5 whitespace-nowrap"
          >
            {copiedKey === "staff-mode-link" ? "Copiado ✓" : "Copiar link"}
          </button>
          <a
            href="https://clickbaixo.com.br/?equipe=1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#16181b] bg-[#16181b]/10 hover:bg-[#16181b]/15 rounded-lg px-3 py-1.5 whitespace-nowrap"
          >
            Abrir agora
          </a>
        </div>
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[#16181b] font-semibold">Estatísticas do site</h2>
          <button
            onClick={loadStats}
            className="text-xs text-[#16181b]/92 hover:text-[#16181b]/92"
          >
            Atualizar
          </button>
        </div>

        {!stats && <p className="text-[#16181b]/92 text-sm">Carregando...</p>}

        {stats && !stats.configured && (
          <p className="text-sm text-amber-700 leading-relaxed">
            O banco de estatísticas ainda não está conectado — por isso os números
            abaixo estão zerados. Peça pro Claude te guiar em como conectar (é só
            instalar o Upstash Redis pelo Marketplace da Vercel, rapidinho).
          </p>
        )}

        {stats && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Visitas (hoje)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.viewsToday}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Visitas (total)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.totalViews}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Cliques em ofertas (hoje)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.clicksToday}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Cliques em ofertas (total)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.totalClicks}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Instalaram o app (hoje)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.installsToday}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Instalaram o app (total)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.totalInstalls}</p>
                {stats.installsByPlatform.length > 0 && (
                  <p className="text-[#16181b]/60 text-[11px] mt-0.5">
                    {stats.installsByPlatform
                      .map((p) => `${p.platform}: ${p.count}`)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <h3 className="text-[#16181b]/92 text-sm font-semibold mb-2">
                  De onde vieram os visitantes
                </h3>
                {stats.topReferrers.length === 0 && (
                  <p className="text-[#16181b]/92 text-sm">Sem dados ainda.</p>
                )}
                <ul className="flex flex-col gap-1">
                  {stats.topReferrers.map((r) => (
                    <li
                      key={r.label}
                      className="flex items-center justify-between text-sm text-[#16181b]/92"
                    >
                      <span>{r.label}</span>
                      <span className="text-[#16181b]/92">{r.count}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[#16181b]/92 text-sm font-semibold mb-2">
                  Cliques por loja
                </h3>
                {stats.clicksByStore.length === 0 && (
                  <p className="text-[#16181b]/92 text-sm">Sem dados ainda.</p>
                )}
                <ul className="flex flex-col gap-1">
                  {stats.clicksByStore.map((s) => {
                    const pct =
                      stats.totalClicks > 0
                        ? Math.round((s.count / stats.totalClicks) * 100)
                        : 0;
                    return (
                      <li
                        key={s.store}
                        className="flex items-center justify-between gap-3 text-sm text-[#16181b]/92"
                      >
                        <span className="truncate">{s.store}</span>
                        <span className="text-[#16181b]/92 shrink-0">
                          {s.count} · {pct}%
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-[#16181b]/60 text-[11px] mt-2 leading-relaxed">
                  Clique de antes dessa atualização não tem loja identificada e
                  não entra nessa lista (mas continua contando no total).
                </p>
              </div>

              <div>
                <h3 className="text-[#16181b]/92 text-sm font-semibold mb-2">
                  Ofertas mais clicadas
                </h3>
                {stats.topOffers.length === 0 && (
                  <p className="text-[#16181b]/92 text-sm">Sem dados ainda.</p>
                )}
                <ul className="flex flex-col gap-1">
                  {stats.topOffers.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between gap-3 text-sm text-[#16181b]/92"
                    >
                      <span className="truncate">{o.title}</span>
                      <span className="text-[#16181b]/92 shrink-0">{o.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-[#16181b] font-semibold">📊 Relatório de período</h2>
          <div className="flex gap-2">
            <button
              onClick={() => loadReport(15)}
              className={`text-xs font-semibold rounded-lg px-3 py-1.5 ${
                reportDays === 15
                  ? "bg-[var(--theme-primary)] text-white"
                  : "bg-[#16181b]/10 text-[#16181b]"
              }`}
            >
              15 dias
            </button>
            <button
              onClick={() => loadReport(30)}
              className={`text-xs font-semibold rounded-lg px-3 py-1.5 ${
                reportDays === 30
                  ? "bg-[var(--theme-primary)] text-white"
                  : "bg-[#16181b]/10 text-[#16181b]"
              }`}
            >
              30 dias
            </button>
          </div>
        </div>

        {reportLoading && <p className="text-[#16181b]/92 text-sm">Calculando...</p>}

        {!reportLoading && report && !report.configured && (
          <p className="text-[#16181b]/92 text-sm">
            Banco de estatísticas não conectado — sem histórico diário pra gerar relatório.
          </p>
        )}

        {!reportLoading && report && report.configured && (
          <>
            <p className="text-[#16181b]/60 text-xs">
              Período: {report.dateFrom} até {report.dateTo}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Visitas no período</p>
                <p className="text-[#16181b] text-xl font-bold">{report.totalViews}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Cliques no período</p>
                <p className="text-[#16181b] text-xl font-bold">{report.totalClicks}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Taxa de clique (CTR)</p>
                <p className="text-[#16181b] text-xl font-bold">{report.ctr.toFixed(1)}%</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/92 text-xs">Visita: 1ª vs 2ª metade</p>
                <p className="text-[#16181b] text-xl font-bold">
                  {report.firstHalf.views} → {report.secondHalf.views}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-4">
              <h3 className="text-[#16181b]/92 text-sm font-semibold mb-2">
                O que esses números dizem
              </h3>
              {report.diagnosis.length === 0 ? (
                <p className="text-[#16181b]/92 text-sm">Sem dado suficiente ainda pra diagnóstico.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {report.diagnosis.map((line, i) => (
                    <li key={i} className="text-[#16181b]/92 text-sm leading-relaxed">
                      • {line}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {report.clicksByStore.length > 0 && (
              <div>
                <h3 className="text-[#16181b]/92 text-sm font-semibold mb-2">
                  Cliques por loja (acumulado desde que começamos a medir)
                </h3>
                <ul className="flex flex-col gap-1">
                  {report.clicksByStore.map((s) => (
                    <li
                      key={s.store}
                      className="flex items-center justify-between text-sm text-[#16181b]/92"
                    >
                      <span>{s.store}</span>
                      <span className="text-[#16181b]/92">{s.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <h2 className="text-[#16181b] font-semibold">🔗 Auditoria de parceiros</h2>
        <p className="text-[#16181b]/92 text-xs leading-relaxed">
          Link salvo de cada painel de afiliado/anúncio — clica e abre direto, sem
          precisar procurar a URL. Depois de conferir lá, anota aqui embaixo os
          números que você viu (cliques, pedidos, ganho), pra ir formando um
          histórico nosso mesmo desses dados que só existem nos painéis de fora.
        </p>

        <ul className="flex flex-col gap-1.5">
          {affiliateLinks.map((link) => (
            <li
              key={link.id}
              className="flex items-center justify-between gap-2 bg-[#16181b]/5 rounded-lg px-3 py-2"
            >
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-[var(--theme-primary)] hover:underline truncate"
              >
                {link.store} ↗
              </a>
              <button
                onClick={() => handleDeleteAffiliateLink(link.id)}
                className="text-xs text-[#16181b]/60 hover:text-red-600 shrink-0"
              >
                Remover
              </button>
            </li>
          ))}
          {affiliateLinks.length === 0 && (
            <p className="text-[#16181b]/92 text-sm">Nenhum link salvo ainda.</p>
          )}
        </ul>

        <div className="flex flex-wrap gap-2 items-center border-t border-[#16181b]/10 pt-3">
          <input
            placeholder="Nome (ex.: Magalu)"
            value={newLinkStore}
            onChange={(e) => setNewLinkStore(e.target.value)}
            className="rounded-lg border border-[#16181b]/15 px-2.5 py-1.5 text-sm w-40"
          />
          <input
            placeholder="https://..."
            value={newLinkUrl}
            onChange={(e) => setNewLinkUrl(e.target.value)}
            className="rounded-lg border border-[#16181b]/15 px-2.5 py-1.5 text-sm flex-1 min-w-[180px]"
          />
          <button
            onClick={handleAddAffiliateLink}
            className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 rounded-lg px-3 py-1.5 whitespace-nowrap"
          >
            Salvar link
          </button>
        </div>

        <div className="border-t border-[#16181b]/10 pt-3 flex flex-col gap-2">
          <h3 className="text-[#16181b]/92 text-sm font-semibold">Anotar o que você viu</h3>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            <select
              value={auditForm.store}
              onChange={(e) => setAuditForm((f) => ({ ...f, store: e.target.value }))}
              className="rounded-lg border border-[#16181b]/15 px-2 py-1.5 text-sm col-span-2 sm:col-span-2"
            >
              <option value="">Loja...</option>
              {affiliateLinks.map((l) => (
                <option key={l.id} value={l.store}>
                  {l.store}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={auditForm.date}
              onChange={(e) => setAuditForm((f) => ({ ...f, date: e.target.value }))}
              className="rounded-lg border border-[#16181b]/15 px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Cliques"
              value={auditForm.clicks}
              onChange={(e) => setAuditForm((f) => ({ ...f, clicks: e.target.value }))}
              className="rounded-lg border border-[#16181b]/15 px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Pedidos"
              value={auditForm.orders}
              onChange={(e) => setAuditForm((f) => ({ ...f, orders: e.target.value }))}
              className="rounded-lg border border-[#16181b]/15 px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Ganho R$"
              value={auditForm.earnings}
              onChange={(e) => setAuditForm((f) => ({ ...f, earnings: e.target.value }))}
              className="rounded-lg border border-[#16181b]/15 px-2 py-1.5 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <input
              placeholder="Observação (opcional)"
              value={auditForm.notes}
              onChange={(e) => setAuditForm((f) => ({ ...f, notes: e.target.value }))}
              className="rounded-lg border border-[#16181b]/15 px-2.5 py-1.5 text-sm flex-1"
            />
            <button
              onClick={handleAddAuditEntry}
              className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 rounded-lg px-3 py-1.5 whitespace-nowrap"
            >
              Salvar anotação
            </button>
          </div>
        </div>

        {auditEntries.length > 0 && (
          <div className="border-t border-[#16181b]/10 pt-3">
            <h3 className="text-[#16181b]/92 text-sm font-semibold mb-2">Histórico</h3>
            <ul className="flex flex-col gap-1 max-h-64 overflow-y-auto">
              {auditEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-2 text-xs text-[#16181b]/92 border-b border-[#16181b]/5 py-1.5 last:border-0"
                >
                  <span className="shrink-0 text-[#16181b]/60">
                    {new Date(entry.date + "T00:00:00").toLocaleDateString("pt-BR")}
                  </span>
                  <span className="font-semibold shrink-0">{entry.store}</span>
                  <span className="flex-1 truncate">
                    {entry.clicks != null && `${entry.clicks} cliques`}
                    {entry.orders != null && ` · ${entry.orders} pedidos`}
                    {entry.earnings != null &&
                      ` · ${entry.earnings.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`}
                    {entry.notes && ` · ${entry.notes}`}
                  </span>
                  <button
                    onClick={() => handleDeleteAuditEntry(entry.id)}
                    className="text-[#16181b]/60 hover:text-red-600 shrink-0"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      </div>

      <div className={activeTab === "divulgacao" ? "flex flex-col gap-8" : "hidden"}>
      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">📣 Compartilhar promoções</h2>
        <p className="text-[#16181b]/92 text-xs leading-relaxed">
          Mensagem já pronta com o link de cada promoção (Mercado Pago, programas da
          Amazon) pra você colar direto numa conversa do WhatsApp, num story ou num
          post. Tem duas versões: &quot;Copiar (WhatsApp)&quot; já vem com negrito
          (os *asteriscos*) pra conversa e grupo do zap, e &quot;Copiar (Facebook)&quot;
          vem sem asterisco, pronta pra colar direto numa publicação da página ou
          grupo do Facebook. Só aparece aqui no painel, ninguém mais vê essa lista.
        </p>
        <div className="flex flex-col gap-5">
          {shareGroups.map((group) => {
            const isWhatsappGroup = group.name === SHARE_GROUP_WHATSAPP;
            return (
              <div key={group.name} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-[11px] font-extrabold uppercase tracking-wide text-[#16181b]/92">
                    {group.name}
                  </h3>
                  <span className="text-[10px] font-semibold text-[#16181b]/92 bg-[#16181b]/8 rounded-full px-2 py-0.5">
                    {group.items.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {group.items.map((item) => (
                    <div
                      key={item.key}
                      className={
                        isWhatsappGroup
                          ? "rounded-lg p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 border border-[#25D366]/30 bg-[#25D366]/8"
                          : "rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
                      }
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[#16181b] text-sm font-semibold truncate">{item.title}</p>
                        <p className="text-[#16181b]/92 text-xs truncate">{item.url}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => copyWithFeedback(`share-${item.key}`, item.message)}
                          className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 rounded-lg px-3 py-1.5 whitespace-nowrap"
                        >
                          {copiedKey === `share-${item.key}` ? "Copiado ✓" : "Copiar (WhatsApp)"}
                        </button>
                        <button
                          onClick={() => copyWithFeedback(`share-fb-${item.key}`, item.messageFacebook)}
                          className="text-xs font-semibold text-white bg-[#1877F2] hover:brightness-110 rounded-lg px-3 py-1.5 whitespace-nowrap"
                        >
                          {copiedKey === `share-fb-${item.key}` ? "Copiado ✓" : "Copiar (Facebook)"}
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(item.message)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#16181b] bg-[#16181b]/10 hover:bg-[#16181b]/15 rounded-lg px-3 py-1.5 whitespace-nowrap"
                        >
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[#16181b] font-semibold">
            Interessados em ofertas{" "}
            <span className="text-[#16181b]/92 font-normal text-sm">
              ({subscribers?.length ?? 0})
            </span>
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={loadSubscribers}
              className="text-xs text-[#16181b]/92 hover:text-[#16181b]/92"
            >
              Atualizar
            </button>
            <button
              onClick={exportSubscribersCsv}
              disabled={!subscribers || subscribers.length === 0}
              className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 disabled:opacity-40 rounded-lg px-3 py-1.5"
            >
              Exportar CSV
            </button>
          </div>
        </div>
        <p className="text-[#16181b]/92 text-xs leading-relaxed">
          Pessoas que deixaram e-mail ou WhatsApp no site pra receber aviso de ofertas
          relâmpago. Exporta em CSV pra usar numa lista de transmissão do WhatsApp ou
          numa ferramenta de e-mail marketing.
        </p>
        {subscribers && subscribers.length > 0 && (
          <ul className="flex flex-col gap-1 max-h-48 overflow-y-auto text-sm">
            {subscribers.slice(0, 20).map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 text-[#16181b]/92 border-b border-[#16181b]/5 py-1 last:border-0"
              >
                <span className="truncate">{s.email ?? s.whatsapp}</span>
                <span className="text-[#16181b]/92 text-xs shrink-0">
                  {new Date(s.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Notificação push (promoção relâmpago)</h2>
        <p className="text-[#16181b]/92 text-xs leading-relaxed">
          Manda um aviso instantâneo pra todo mundo que autorizou notificações no navegador do
          Clickbaixo — sem precisar de e-mail nem WhatsApp. Bom pra avisar de oferta relâmpago ou
          produto novo quente.
        </p>
        <input
          type="text"
          value={pushTitle}
          onChange={(e) => setPushTitle(e.target.value)}
          placeholder="Título (ex.: Promoção relâmpago! ⚡)"
          className="rounded-lg border border-[#16181b]/10 px-3 py-2 text-sm text-[#16181b]"
        />
        <input
          type="text"
          value={pushBody}
          onChange={(e) => setPushBody(e.target.value)}
          placeholder="Texto (ex.: Notebook ASUS com 30% off agora!)"
          className="rounded-lg border border-[#16181b]/10 px-3 py-2 text-sm text-[#16181b]"
        />
        <input
          type="text"
          value={pushUrl}
          onChange={(e) => setPushUrl(e.target.value)}
          placeholder="Link ao clicar (padrão: /)"
          className="rounded-lg border border-[#16181b]/10 px-3 py-2 text-sm text-[#16181b]"
        />
        <select
          value={pushCategory}
          onChange={(e) => setPushCategory(e.target.value as typeof pushCategory)}
          className="rounded-lg border border-[#16181b]/10 px-3 py-2 text-sm text-[#16181b]"
        >
          <option value="">Enviar pra todo mundo</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              Só quem se interessa por {c.label}
            </option>
          ))}
        </select>
        <select
          value={pushAudience}
          onChange={(e) => setPushAudience(e.target.value as typeof pushAudience)}
          className="rounded-lg border border-[#16181b]/10 px-3 py-2 text-sm text-[#16181b]"
        >
          <option value="all">Público: todo mundo (VIP e geral juntos)</option>
          <option value="vip">Público: só assinantes VIP (manda isso primeiro)</option>
          <option value="geral">Público: só não-VIP (manda ~1h depois do VIP)</option>
        </select>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSendPush}
            disabled={pushSending}
            className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 disabled:opacity-40 rounded-lg px-4 py-2"
          >
            {pushSending ? "Enviando..." : "Enviar notificação"}
          </button>
          {pushResult && <span className="text-xs text-[#16181b]/92">{pushResult}</span>}
        </div>
      </div>
      </div>

      <div className={activeTab === "vip" ? "flex flex-col gap-8" : "hidden"}>
      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Clickbaixo VIP</h2>

        <div>
          <h3 className="text-[#16181b]/92 text-xs font-semibold uppercase tracking-wide mb-2">
            Buscas personalizadas pendentes
          </h3>
          {!vipSearchRequests || vipSearchRequests.filter((r) => r.status === "pendente").length === 0 ? (
            <p className="text-[#16181b]/92 text-xs">Nenhum pedido pendente.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {vipSearchRequests
                .filter((r) => r.status === "pendente")
                .map((r) => (
                  <li key={r.id} className="rounded-lg border border-[#16181b]/10 p-3 text-xs">
                    <p className="font-semibold text-[#16181b]">{r.name} · {r.email}</p>
                    <p className="text-[#16181b]/92 mt-1">{r.oQueProcura}</p>
                    {r.faixaPreco && <p className="text-[#16181b]/92 mt-0.5">Faixa: {r.faixaPreco}</p>}
                    {r.observacoes && <p className="text-[#16181b]/92 mt-0.5">Obs: {r.observacoes}</p>}
                    <button
                      onClick={() => handleResolveSearchRequest(r.id)}
                      className="mt-2 text-xs font-semibold text-[var(--theme-primary)] hover:underline"
                    >
                      Marcar como respondido
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-[#16181b]/92 text-xs font-semibold uppercase tracking-wide mb-2 mt-2">
            Verificações de anúncio ({vipAdChecks?.filter((c) => !c.reviewed).length ?? 0} não revisadas)
          </h3>
          {!vipAdChecks || vipAdChecks.length === 0 ? (
            <p className="text-[#16181b]/92 text-xs">Nenhuma verificação ainda.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {vipAdChecks.slice(0, 30).map((c) => (
                <li
                  key={c.id}
                  className={`rounded-lg border p-3 text-xs ${
                    c.reviewed
                      ? "border-[#16181b]/10 opacity-60"
                      : c.verdict === "alto_risco"
                        ? "border-red-400/50 bg-red-50"
                        : c.verdict === "atencao"
                          ? "border-amber-400/50 bg-amber-50"
                          : "border-emerald-400/50 bg-emerald-50"
                  }`}
                >
                  <p className="font-semibold text-[#16181b]">
                    {c.email} · <span className="uppercase">{c.verdict.replace("_", " ")}</span>
                  </p>
                  <p className="text-[#16181b]/92 mt-1 break-all">{c.url}</p>
                  {c.precoInformado && (
                    <p className="text-[#16181b]/92 mt-0.5">Preço informado: {c.precoInformado}</p>
                  )}
                  {c.observacoes && <p className="text-[#16181b]/92 mt-0.5">Obs: {c.observacoes}</p>}
                  <ul className="mt-1.5 flex flex-col gap-0.5">
                    {c.signals.map((s, i) => (
                      <li key={i} className="text-[#16181b]/92">
                        • {s}
                      </li>
                    ))}
                  </ul>
                  {!c.reviewed && (
                    <button
                      onClick={() => handleReviewAdCheck(c.id)}
                      className="mt-2 text-xs font-semibold text-[var(--theme-primary)] hover:underline"
                    >
                      Marcar como revisado
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-[#16181b]/92 text-xs font-semibold uppercase tracking-wide mb-2 mt-2">
            Assinantes ({vipAccounts?.length ?? 0})
          </h3>
          {!vipAccounts || vipAccounts.length === 0 ? (
            <p className="text-[#16181b]/92 text-xs">Nenhum assinante ainda.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {vipAccounts.map((a) => (
                <li key={a.email} className="text-xs text-[#16181b]/92 flex justify-between gap-2">
                  <span>
                    {a.name} · {a.email}
                    {a.referredBy && (
                      <span className="text-[#16181b]/92"> (indicado por {a.referredBy})</span>
                    )}
                  </span>
                  <span className="font-semibold shrink-0">{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-[#16181b]/92 text-xs font-semibold uppercase tracking-wide mb-2 mt-2">
            Indicações ({vipReferralRewards?.length ?? 0})
          </h3>
          {!vipReferralRewards || vipReferralRewards.length === 0 ? (
            <p className="text-[#16181b]/92 text-xs">Nenhuma indicação convertida ainda.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {vipReferralRewards.map((r) => (
                <li key={r.id} className="text-xs text-[#16181b]/92 flex justify-between gap-2">
                  <span>
                    {r.referrerEmail} → {r.referredEmail}
                  </span>
                  <span className={`font-semibold shrink-0 ${r.success ? "text-emerald-700" : "text-red-600"}`}>
                    {r.success ? "1 mês grátis concedido ✅" : `falhou (${r.error ?? "erro"})`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      </div>

      <div className={activeTab === "parceiros" ? "flex flex-col gap-8" : "hidden"}>
      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-[#16181b] font-semibold">Parceiros (indicadores externos)</h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#16181b]/92">Comissão (ofertas afiliadas):</label>
              <input
                value={commissionInput}
                onChange={(e) => setCommissionInput(e.target.value)}
                className="w-16 rounded-lg bg-white border border-[#16181b]/15 px-2 py-1 text-xs text-[#16181b]"
              />
              <span className="text-xs text-[#16181b]/92">%</span>
              <button
                onClick={handleSaveCommissionPercent}
                className="text-xs font-semibold text-[var(--theme-primary)] hover:underline"
              >
                Salvar
              </button>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#16181b]/92">Comissão (produtos próprios):</label>
              <input
                value={ownProductCommissionInput}
                onChange={(e) => setOwnProductCommissionInput(e.target.value)}
                className="w-16 rounded-lg bg-white border border-[#16181b]/15 px-2 py-1 text-xs text-[#16181b]"
              />
              <span className="text-xs text-[#16181b]/92">%</span>
              <button
                onClick={handleSaveOwnProductCommissionPercent}
                className="text-xs font-semibold text-[var(--theme-primary)] hover:underline"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
        <p className="text-[#16181b]/92 text-xs -mt-2">
          Cada % é aplicada sobre o valor da venda pra calcular a comissão — hoje {commissionPercent}%
          nas ofertas afiliadas (Amazon, Mercado Livre etc.) e {ownProductCommissionPercent}% nos seus
          produtos próprios (sem a loja parceira tirando a parte dela, dá pra repassar mais). Não existe confirmação
          automática de compra — cada venda abaixo é lançada à mão, quando o parceiro avisar que
          vendeu.
        </p>

        <form onSubmit={handleCreatePartner} className="flex flex-wrap gap-2 items-start">
          <input
            required
            placeholder="Nome do parceiro"
            value={newPartner.name}
            onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value })}
            className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-sm text-[#16181b]"
          />
          <input
            required
            placeholder="Contato (WhatsApp, e-mail…)"
            value={newPartner.contact}
            onChange={(e) => setNewPartner({ ...newPartner, contact: e.target.value })}
            className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-sm text-[#16181b]"
          />
          <button
            type="submit"
            disabled={partnerSaving}
            className="btn-primary rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-60"
          >
            {partnerSaving ? "Cadastrando…" : "Cadastrar parceiro"}
          </button>
        </form>
        {partnerError && <p className="text-xs font-semibold text-red-600">{partnerError}</p>}

        {!partners || partners.length === 0 ? (
          <p className="text-[#16181b]/92 text-xs">Nenhum parceiro cadastrado ainda.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {partners.map((p) => {
              const clicks = partnerClicks[p.id] ?? [];
              const totalClicks = clicks.reduce((sum, c) => sum + c.count, 0);
              const sales = (partnerSales ?? []).filter((s) => s.partnerId === p.id);
              const totalSaleValue = sales.reduce((sum, s) => sum + s.saleValue, 0);
              const totalCommission = sales.reduce((sum, s) => sum + s.commissionValue, 0);

              return (
                <li key={p.id} className="rounded-lg border border-[#16181b]/10 p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <span className="text-sm font-bold text-[#16181b]">{p.name}</span>
                      <span className="text-xs text-[#16181b]/92 ml-2">{p.contact}</span>
                      {!p.active && (
                        <span className="text-xs font-semibold text-red-600 ml-2">(inativo)</span>
                      )}
                    </div>
                    <button
                      onClick={() => handleTogglePartnerActive(p.id, !p.active)}
                      className="text-xs font-semibold text-[var(--theme-primary)] hover:underline shrink-0"
                    >
                      {p.active ? "Desativar" : "Reativar"}
                    </button>
                  </div>

                  <div className="text-xs text-[#16181b]/92 flex flex-wrap gap-x-4 gap-y-1">
                    <span>{totalClicks} clique{totalClicks === 1 ? "" : "s"} nos links</span>
                    <span>
                      {sales.length} venda{sales.length === 1 ? "" : "s"} confirmada
                      {sales.length === 1 ? "" : "s"} · R$ {totalSaleValue.toFixed(2)}
                    </span>
                    <span className="font-semibold text-emerald-700">
                      Comissão a pagar: R$ {totalCommission.toFixed(2)}
                    </span>
                  </div>

                  {clicks.length > 0 && (
                    <ul className="text-xs text-[#16181b]/92 flex flex-col gap-0.5">
                      {clicks.slice(0, 5).map((c) => (
                        <li key={c.offerId} className="flex items-center justify-between gap-2">
                          <span className="truncate">{c.offerTitle || c.offerId}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span>{c.count}x</span>
                            <button
                              onClick={() => copyPartnerLink(p.id, c.offerId)}
                              className="font-semibold text-[var(--theme-primary)] hover:underline"
                            >
                              {copiedKey === `partner-link-${p.id}-${c.offerId}` ? "Copiado ✓" : "Copiar link"}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-2 items-center pt-1">
                    <select
                      value={saleForm.partnerId === p.id ? saleForm.offerId : ""}
                      onChange={(e) =>
                        setSaleForm({ partnerId: p.id, offerId: e.target.value, saleValue: "", notes: "" })
                      }
                      className="rounded-lg bg-white border border-[#16181b]/15 px-2 py-1.5 text-xs text-[#16181b]"
                    >
                      <option value="">Escolher oferta…</option>
                      {offers.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.title}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!saleForm.offerId || saleForm.partnerId !== p.id}
                      onClick={() => copyPartnerLink(p.id, saleForm.offerId)}
                      className="text-xs font-semibold text-[var(--theme-primary)] hover:underline disabled:opacity-40"
                    >
                      {copiedKey === `partner-link-${p.id}-${saleForm.offerId}` ? "Copiado ✓" : "Copiar link rastreável"}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyPartnerPrimeLink(p.id)}
                      className="text-xs font-semibold text-[#00a8e1] hover:underline"
                    >
                      {copiedKey === `partner-prime-${p.id}` ? "Copiado ✓" : "Copiar link do Amazon Prime"}
                    </button>
                  </div>

                  {saleForm.partnerId === p.id && saleForm.offerId && (
                    <form
                      onSubmit={handleRegisterSale}
                      className="flex flex-wrap gap-2 items-center pt-1 border-t border-[#16181b]/10 mt-1"
                    >
                      <input
                        required
                        placeholder="Valor da venda (R$)"
                        value={saleForm.saleValue}
                        onChange={(e) => setSaleForm({ ...saleForm, saleValue: e.target.value })}
                        className="w-32 rounded-lg bg-white border border-[#16181b]/15 px-2 py-1.5 text-xs text-[#16181b]"
                      />
                      <input
                        placeholder="Observação (opcional)"
                        value={saleForm.notes}
                        onChange={(e) => setSaleForm({ ...saleForm, notes: e.target.value })}
                        className="flex-1 min-w-[140px] rounded-lg bg-white border border-[#16181b]/15 px-2 py-1.5 text-xs text-[#16181b]"
                      />
                      <button
                        type="submit"
                        disabled={saleSaving}
                        className="btn-primary rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                      >
                        {saleSaving ? "Salvando…" : "Confirmar venda"}
                      </button>
                    </form>
                  )}
                  {saleForm.partnerId === p.id && saleError && (
                    <p className="text-xs font-semibold text-red-600">{saleError}</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      </div>

      <div className={activeTab === "marketplace" ? "flex flex-col gap-8" : "hidden"}>
      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-[#16181b] font-semibold">Marketplace (vendedores terceiros)</h2>
          <p className="text-xs text-[#16181b]/92">
            Cadastro público em /marketplace/vender — ainda sem anúncio de produto nem split de
            pagamento, só a aprovação de perfil.
          </p>
        </div>

        {sellers === null ? (
          <p className="text-sm text-[#16181b]/92">Carregando…</p>
        ) : sellers.length === 0 ? (
          <p className="text-sm text-[#16181b]/92">Nenhum cadastro de vendedor ainda.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {sellers.map((s) => (
              <li
                key={s.id}
                className="rounded-lg border border-[#16181b]/10 p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <p className="text-sm font-semibold text-[#16181b]">{s.name}</p>
                    <p className="text-xs text-[#16181b]/92">
                      {s.email} · {s.whatsapp}
                      {s.city ? ` · ${s.city}` : ""}
                    </p>
                    <p className="text-xs text-[#16181b]/92">
                      CPF/CNPJ: {s.cpfCnpj} · Nasc.: {s.birthDate}
                    </p>
                    <p className="text-xs text-[#16181b]/92">Pix: {s.pixKey}</p>
                    {(s.instagram || s.facebook) && (
                      <p className="text-xs text-[#16181b]/92">
                        {s.instagram ? `Instagram: ${s.instagram}` : ""}
                        {s.instagram && s.facebook ? " · " : ""}
                        {s.facebook ? `Facebook: ${s.facebook}` : ""}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      s.status === "approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : s.status === "rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {s.status === "approved"
                      ? "Aprovado"
                      : s.status === "rejected"
                        ? "Recusado"
                        : "Em análise"}
                  </span>
                </div>

                {s.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      disabled={sellerActionId === s.id}
                      onClick={() => handleSellerAction(s.id, "approve")}
                      className="btn-primary rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                    >
                      Aprovar
                    </button>
                    <button
                      disabled={sellerActionId === s.id}
                      onClick={() => handleSellerAction(s.id, "reject")}
                      className="rounded-lg px-3 py-1.5 text-xs font-bold border border-red-200 text-red-700 disabled:opacity-60"
                    >
                      Recusar
                    </button>
                  </div>
                )}
                {s.status === "approved" && (
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => copyProductFormLink(s.id)}
                      className="self-start rounded-lg px-3 py-1.5 text-xs font-bold border border-[#16181b]/15 text-[#16181b]"
                    >
                      {copiedKey === `seller-products-${s.id}` ? "Copiado ✓" : "Copiar link pra anunciar produto"}
                    </button>
                    <button
                      onClick={() => copySellerOrdersLink(s.id)}
                      className="self-start rounded-lg px-3 py-1.5 text-xs font-bold border border-[#16181b]/15 text-[#16181b]"
                    >
                      {copiedKey === `seller-orders-${s.id}` ? "Copiado ✓" : "Copiar link de pedidos"}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-[#16181b] font-semibold">
            Marketplace (produtos) · comissão atual: {marketplaceCommissionPercent}%
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-xs text-[#16181b]/92">Comissão do Clickbaixo:</label>
            <input
              value={marketplaceCommissionInput}
              onChange={(e) => setMarketplaceCommissionInput(e.target.value)}
              className="w-16 rounded-lg bg-white border border-[#16181b]/15 px-2 py-1 text-xs text-[#16181b]"
            />
            <span className="text-xs text-[#16181b]/92">%</span>
            <button
              onClick={handleSaveMarketplaceCommissionPercent}
              className="text-xs font-semibold text-[var(--theme-primary)] hover:underline"
            >
              Salvar
            </button>
          </div>
        </div>

        {marketplaceProducts === null ? (
          <p className="text-sm text-[#16181b]/92">Carregando…</p>
        ) : marketplaceProducts.length === 0 ? (
          <p className="text-sm text-[#16181b]/92">Nenhum produto enviado ainda.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {marketplaceProducts.map((p) => (
              <li key={p.id} className="rounded-lg border border-[#16181b]/10 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <p className="text-sm font-semibold text-[#16181b]">{p.title}</p>
                    <p className="text-xs text-[#16181b]/92">{formatBRL(p.price)}</p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      p.status === "approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : p.status === "rejected"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {p.status === "approved" ? "Aprovado" : p.status === "rejected" ? "Recusado" : "Em análise"}
                  </span>
                </div>
                {p.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      disabled={productActionId === p.id}
                      onClick={() => handleProductAction(p.id, "approve")}
                      className="btn-primary rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                    >
                      Aprovar
                    </button>
                    <button
                      disabled={productActionId === p.id}
                      onClick={() => handleProductAction(p.id, "reject")}
                      className="rounded-lg px-3 py-1.5 text-xs font-bold border border-red-200 text-red-700 disabled:opacity-60"
                    >
                      Recusar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <h2 className="text-[#16181b] font-semibold">Marketplace (pedidos)</h2>
        <p className="text-xs text-[#16181b]/92 -mt-2">
          Pedido pago fica &quot;aguardando entrega&quot; — confirme a entrega quando o comprador
          avisar que recebeu, e só depois repasse a parte do vendedor via Pix na chave mostrada
          aqui.
        </p>

        {marketplaceOrders === null ? (
          <p className="text-sm text-[#16181b]/92">Carregando…</p>
        ) : marketplaceOrders.length === 0 ? (
          <p className="text-sm text-[#16181b]/92">Nenhum pedido pago ainda.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {marketplaceOrders.map((o) => {
              const seller = sellers?.find((s) => s.id === o.sellerId);
              return (
                <li key={o.id} className="rounded-lg border border-[#16181b]/10 p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-semibold text-[#16181b]">{o.productTitle}</p>
                      <p className="text-xs text-[#16181b]/92">
                        Comprador: {o.buyerName} · {o.buyerPhone}
                      </p>
                      <p className="text-xs text-[#16181b]/92">
                        Venda: {formatBRL(o.saleValue)} · Comissão Clickbaixo ({o.commissionPercent}%):{" "}
                        {formatBRL(o.commissionValue)} · Repasse ao vendedor: {formatBRL(o.sellerPayout)}
                      </p>
                      {seller && (
                        <p className="text-xs text-[#16181b]/92">
                          Vendedor: {seller.name} · Pix: {seller.pixKey}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-amber-50 text-amber-700">
                      {o.status === "pago_aguardando_entrega" && "Pago — aguardando entrega"}
                      {o.status === "entrega_confirmada" && "Entrega confirmada — repassar"}
                      {o.status === "repassado" && "Repassado"}
                      {o.status === "cancelado" && "Cancelado"}
                    </span>
                  </div>

                  {o.status === "pago_aguardando_entrega" && (
                    <button
                      disabled={orderActionId === o.id}
                      onClick={() => handleOrderAction(o.id, "confirm-delivery")}
                      className="btn-primary self-start rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                    >
                      Confirmar entrega
                    </button>
                  )}
                  {o.status === "entrega_confirmada" && (
                    <button
                      disabled={orderActionId === o.id}
                      onClick={() => handleOrderAction(o.id, "confirm-payout")}
                      className="btn-primary self-start rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                    >
                      Já repassei via Pix — marcar como repassado
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      </div>

      <div className={activeTab === "vitrine" ? "flex flex-col gap-8" : "hidden"}>
        <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-[#16181b] font-semibold">📺 Vitrine digital</h2>
          <p className="text-[#16181b]/92 text-xs leading-relaxed">
            Uma tela separada, feita pra abrir numa Smart TV ou monitor nos pontos físicos (loja, parceiros) e
            ficar rodando sozinha, em tela cheia, trocando de publicidade a cada 20 segundos — misturando os
            banners daqui com o anúncio da Adsterra.
          </p>
          <div className="flex gap-2 flex-wrap">
            <a
              href="/vitrine"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary rounded-lg px-3 py-1.5 text-xs font-bold self-start"
            >
              Abrir a vitrine (pra deixar na TV)
            </a>
            <button
              onClick={() => copyWithFeedback("vitrine-link", "https://clickbaixo.com.br/vitrine")}
              className="rounded-lg px-3 py-1.5 text-xs font-bold self-start border border-[#16181b]/20 text-[#16181b]"
            >
              {copiedKey === "vitrine-link" ? "Copiado!" : "Copiar link da vitrine"}
            </button>
          </div>
        </div>

        <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
          <h2 className="text-[#16181b] font-semibold">Banners da vitrine</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={newBannerTitle}
              onChange={(e) => setNewBannerTitle(e.target.value)}
              placeholder="Título (ex: Promoção Ozonteck)"
              className="rounded-lg border border-[#16181b]/20 px-3 py-2 text-sm"
            />
            <input
              value={newBannerImageUrl}
              onChange={(e) => setNewBannerImageUrl(e.target.value)}
              placeholder="URL da imagem"
              className="rounded-lg border border-[#16181b]/20 px-3 py-2 text-sm"
            />
            <input
              value={newBannerLinkUrl}
              onChange={(e) => setNewBannerLinkUrl(e.target.value)}
              placeholder="Link ao clicar (opcional)"
              className="rounded-lg border border-[#16181b]/20 px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={handleAddVitrineBanner}
            disabled={!newBannerTitle.trim() || !newBannerImageUrl.trim()}
            className="btn-primary rounded-lg px-3 py-1.5 text-xs font-bold self-start disabled:opacity-60"
          >
            Adicionar banner
          </button>

          {vitrineBanners.length === 0 ? (
            <p className="text-[#16181b]/70 text-xs">
              Nenhum banner cadastrado ainda — a vitrine vai mostrar só o anúncio da Adsterra até você
              adicionar algum aqui.
            </p>
          ) : (
            <ul className="flex flex-col gap-2 mt-2">
              {vitrineBanners.map((b, i) => (
                <li
                  key={b.id}
                  className="flex items-center gap-3 rounded-lg border border-[#16181b]/10 p-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.imageUrl} alt={b.title} className="w-16 h-12 object-cover rounded-md bg-black/5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[#16181b] text-sm font-semibold truncate">{b.title}</p>
                    {b.linkUrl && <p className="text-[#16181b]/60 text-xs truncate">{b.linkUrl}</p>}
                  </div>
                  <button
                    onClick={() => handleReorderVitrineBanner(b.id, "up")}
                    disabled={i === 0}
                    className="rounded-md px-2 py-1 text-xs border border-[#16181b]/20 text-[#16181b] disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => handleReorderVitrineBanner(b.id, "down")}
                    disabled={i === vitrineBanners.length - 1}
                    className="rounded-md px-2 py-1 text-xs border border-[#16181b]/20 text-[#16181b] disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => handleToggleVitrineBanner(b.id, !b.enabled)}
                    className={`rounded-md px-2 py-1 text-xs font-bold ${
                      b.enabled ? "bg-green-100 text-green-800" : "bg-[#16181b]/10 text-[#16181b]/60"
                    }`}
                  >
                    {b.enabled ? "Ativo" : "Pausado"}
                  </button>
                  <button
                    onClick={() => handleDeleteVitrineBanner(b.id)}
                    className="rounded-md px-2 py-1 text-xs font-bold bg-red-100 text-red-700"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={activeTab === "ofertas" ? "flex flex-col gap-8" : "hidden"}>
      {(expiredOffers.length > 0 || expiringSoonOffers.length > 0) && (
        <div className="offer-card rounded-xl p-5 flex flex-col gap-3 border-2 border-orange-400/60">
          <h2 className="text-[#16181b] font-semibold">⏰ Ofertas expirando</h2>
          <p className="text-[#16181b]/92 text-xs leading-relaxed">
            Só ofertas com prazo marcado (promoção relâmpago) aparecem aqui — a
            maioria não tem prazo e nunca entra nessa lista.
          </p>
          {expiredOffers.length > 0 && (
            <div className="flex flex-col gap-1">
              <h3 className="text-[#16181b]/92 text-xs font-semibold uppercase tracking-wide">
                Já expiradas ({expiredOffers.length})
              </h3>
              <ul className="flex flex-col gap-1">
                {expiredOffers.map((o) => (
                  <li
                    key={o.id}
                    className="flex items-center justify-between gap-3 text-sm bg-red-500/10 rounded-lg px-3 py-1.5"
                  >
                    <span className="truncate text-[#16181b]/92">{o.title}</span>
                    <button
                      onClick={() => handleEdit(o)}
                      className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 rounded-lg px-2.5 py-1 shrink-0"
                    >
                      Editar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {expiringSoonOffers.length > 0 && (
            <div className="flex flex-col gap-1">
              <h3 className="text-[#16181b]/92 text-xs font-semibold uppercase tracking-wide">
                Vencendo nas próximas 48h ({expiringSoonOffers.length})
              </h3>
              <ul className="flex flex-col gap-1">
                {expiringSoonOffers.map((o) => (
                  <li
                    key={o.id}
                    className="flex items-center justify-between gap-3 text-sm bg-orange-500/10 rounded-lg px-3 py-1.5"
                  >
                    <span className="truncate text-[#16181b]/92">{o.title}</span>
                    <span className="text-[#16181b]/60 text-xs shrink-0">
                      até {new Date(o.expiresAt!).toLocaleString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <button
                      onClick={() => handleEdit(o)}
                      className="text-xs font-semibold text-white bg-[var(--theme-primary)] hover:brightness-110 rounded-lg px-2.5 py-1 shrink-0"
                    >
                      Editar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      {prefilled && (
        <p className="text-sm text-accent -mt-4">
          Dados preenchidos automaticamente pelo atalho — confira antes de salvar.
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="offer-card rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Título da oferta"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] sm:col-span-2"
        />
        <select
          value={form.category}
          onChange={(e) =>
            setForm({ ...form, category: e.target.value as Offer["category"] })
          }
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b]"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          placeholder="Link da imagem (URL)"
          value={form.imageUrl}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b]"
        />

        <label className="flex items-center gap-2 text-sm text-[#16181b] sm:col-span-2 -mb-1">
          <input
            type="checkbox"
            checked={form.isOwnProduct}
            onChange={(e) => setForm({ ...form, isOwnProduct: e.target.checked })}
            className="w-4 h-4"
          />
          Produto próprio (eu que vendo, não é afiliado — o clique vai abrir o WhatsApp)
        </label>

        <input
          type="number"
          step="0.01"
          placeholder="Preço antigo (opcional)"
          value={form.priceOld}
          onChange={(e) => setForm({ ...form, priceOld: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b]"
        />
        <input
          required
          type="number"
          step="0.01"
          placeholder="Preço atual (anunciado no site)"
          value={form.priceNew}
          onChange={(e) => setForm({ ...form, priceNew: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b]"
        />

        <label className="flex flex-col gap-1 text-xs text-[#16181b]/92 sm:col-span-2">
          Expira em (opcional — pra promoção relâmpago tipo &quot;termina em&quot; da
          Shopee; depois do prazo a oferta some sozinha das vitrines públicas)
          <input
            type="datetime-local"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] text-sm"
          />
        </label>

        {form.isOwnProduct ? (
          <div className="sm:col-span-2 flex flex-col gap-2">
            <input
              type="number"
              step="0.01"
              placeholder="Preço líquido que você quer ficar (R$)"
              value={form.netPrice}
              onChange={(e) => setForm({ ...form, netPrice: e.target.value })}
              className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] w-full"
            />
            {form.netPrice && Number(form.netPrice) > 0 && (
              <p className="text-xs text-[#16181b]/92">
                Pra ficar com {formatBRL(Number(form.netPrice))} líquido depois de pagar{" "}
                {ownProductCommissionPercent}% de comissão, anuncie por{" "}
                <strong>
                  {formatBRL(Number(form.netPrice) / (1 - ownProductCommissionPercent / 100))}
                </strong>
                .{" "}
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      priceNew: (
                        Number(form.netPrice) /
                        (1 - ownProductCommissionPercent / 100)
                      ).toFixed(2),
                    })
                  }
                  className="font-semibold text-[var(--theme-primary)] hover:underline"
                >
                  Usar esse valor no preço atual
                </button>
              </p>
            )}
          </div>
        ) : (
          <input
            required
            placeholder="Link de afiliado (Amazon SiteStripe, Mercado Livre, etc.)"
            value={form.affiliateUrl}
            onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })}
            className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] sm:col-span-2"
          />
        )}
        <input
          placeholder="Coleções (opcional, separadas por vírgula: black-friday, natal)"
          value={form.tagsInput}
          onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] sm:col-span-2"
        />
        {error && <p className="text-red-600 text-sm sm:col-span-2">{error}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary rounded-lg px-4 py-2 font-medium disabled:opacity-60"
          >
            {saving
              ? "Salvando..."
              : editingId
              ? "Salvar alterações"
              : "Adicionar oferta"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-lg px-4 py-2 font-medium text-[#16181b]/92 hover:text-[#16181b] border border-[#16181b]/15"
            >
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Importar vários de uma vez</h2>
        <p className="text-sm text-[#16181b]/92">
          Cola aqui o bloco que o Claude te mandar no chat (uma lista de
          ofertas em JSON) e clica em Importar.
        </p>
        <textarea
          rows={6}
          placeholder='[{"title": "...", "priceNew": 199.9, "affiliateUrl": "...", "imageUrl": "..."}]'
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] font-mono text-xs"
        />
        {bulkError && <p className="text-red-600 text-sm">{bulkError}</p>}
        {bulkMsg && <p className="text-accent text-sm">{bulkMsg}</p>}
        <button
          onClick={handleBulkImport}
          disabled={bulkSaving || !bulkText.trim()}
          className="btn-primary rounded-lg px-4 py-2 font-medium disabled:opacity-60 self-start"
        >
          {bulkSaving ? "Importando..." : "Importar"}
        </button>
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Limpeza por parceiro</h2>
        <p className="text-sm text-[#16181b]/92">
          Um botão pra cada parceiro — remove de uma vez só as ofertas dele
          (útil pra recadastrar um lote inteiro com os links corretos). Pra
          tirar oferta avulsa, continua usando o &quot;Remover&quot; de cada
          uma lá embaixo.
        </p>
        <div className="flex flex-wrap gap-2">
          {KNOWN_PARTNERS.map((partnerName) => {
            const count = offers.filter(
              (o) =>
                !o.isOwnProduct &&
                !o.marketplaceProductId &&
                getPartnerName(o.affiliateUrl) === partnerName
            ).length;
            return (
              <button
                key={partnerName}
                onClick={() => handleDeleteAllFromPartner(partnerName)}
                disabled={removingPartner !== null || count === 0}
                className="rounded-lg px-3 py-1.5 text-sm font-medium border border-red-600 text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:hover:bg-transparent"
              >
                {removingPartner === partnerName
                  ? "Removendo..."
                  : `Remover tudo: ${partnerName} (${count})`}
              </button>
            );
          })}
        </div>
        {removePartnerMsg && (
          <p className="text-sm text-[#16181b]/92">{removePartnerMsg}</p>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Diagnóstico: duplicadas e não sincronizadas</h2>
        <p className="text-sm text-[#16181b]/92">
          Verifica se tem oferta cadastrada duas vezes (mesmo título) ou
          oferta que está no arquivo mas nunca apareceu de verdade no site
          (ficou &quot;presa&quot; antes de sincronizar). Marca tudo pra
          excluir por padrão — só desmarca o que quiser manter antes de
          confirmar.
        </p>
        <button
          onClick={handleCheckDiagnostics}
          disabled={diagnosticsLoading}
          className="rounded-lg px-4 py-2 font-medium border border-[#16181b]/15 text-[#16181b] hover:bg-[#16181b]/5 disabled:opacity-60 self-start"
        >
          {diagnosticsLoading ? "Verificando..." : "Verificar problemas"}
        </button>
        <div className="border-t border-[#16181b]/10 pt-3 flex flex-col gap-2">
          <p className="text-sm text-[#16181b]/92">
            <strong>Pendências travadas:</strong> mudou a categoria ou marcou
            uma oferta numa coleção (tag, tipo &quot;natal&quot;) direto no
            arquivo, numa oferta que já estava no ar? Isso sozinho não
            aparece no site — clica aqui pra destravar e aplicar essas
            correções nas ofertas que já estão publicadas, sem precisar
            editar uma por uma no painel.
          </p>
          <button
            onClick={handleSyncCategories}
            disabled={syncingCategories}
            className="rounded-lg px-4 py-2 font-medium border border-[#16181b]/15 text-[#16181b] hover:bg-[#16181b]/5 disabled:opacity-60 self-start"
          >
            {syncingCategories ? "Verificando e corrigindo..." : "Corrigir pendências (categoria/tags)"}
          </button>
          {syncCategoriesMsg && (
            <p className="text-sm text-[#16181b]/92">{syncCategoriesMsg}</p>
          )}
        </div>
        <div className="border-t border-[#16181b]/10 pt-3 flex flex-col gap-2">
          <p className="text-sm text-[#16181b]/92">
            <strong>Guardar fotos dos produtos:</strong> baixa a foto de cada
            produto uma vez só e guarda pronta pro catálogo nunca mais
            depender de buscar na hora na rede do parceiro (é aí que a maioria
            falhava). Roda em pedacinhos, sem risco de travar — clica e espera
            terminar (mostra o progresso). Precisa rodar de novo só quando
            tiver produto novo; produto já guardado não é buscado de novo.
            <strong> Faz isso antes de baixar o catálogo ou o livreto.</strong>
          </p>
          <button
            onClick={handleCacheImagens}
            disabled={cachingImages}
            className="rounded-lg px-4 py-2 font-medium border border-[#0a7d3f]/40 bg-[#0a7d3f]/10 text-[#16181b] hover:bg-[#0a7d3f]/15 disabled:opacity-60 self-start"
          >
            {cachingImages ? "Guardando..." : "Guardar fotos dos produtos"}
          </button>
          {cacheImagensMsg && (
            <p className="text-sm text-[#16181b]/92 whitespace-pre-line">{cacheImagensMsg}</p>
          )}
          {imageFailures.length > 0 && (
            <div className="flex flex-col gap-2 border border-[#16181b]/10 rounded-lg p-3">
              <p className="text-sm text-[#16181b]/92">
                Essas fotos o servidor não conseguiu baixar sozinho. Se a foto
                aparece normal pra você no site do parceiro, salva ela
                (clique com o botão direito → salvar imagem) e manda aqui —
                guardamos exatamente o que você mandar.
              </p>
              <div className="flex flex-col gap-2">
                {imageFailures.map((f) => (
                  <div
                    key={f.imageUrl}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm border-t border-[#16181b]/10 pt-2"
                  >
                    <span className="flex-1 text-[#16181b]/85">
                      {f.title} <span className="text-[#16181b]/50">— {f.reason}</span>
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={manualUploadStatus[f.imageUrl] === "enviando"}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleManualImageUpload(f.imageUrl, file);
                      }}
                      className="text-xs"
                    />
                    {manualUploadStatus[f.imageUrl] === "enviando" && (
                      <span className="text-xs text-[#16181b]/60">Enviando...</span>
                    )}
                    {manualUploadStatus[f.imageUrl] === "erro" && (
                      <span className="text-xs text-red-600">Não consegui guardar, tenta de novo.</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="border-t border-[#16181b]/10 pt-3 flex flex-col gap-2">
          <p className="text-sm text-[#16181b]/92">
            <strong>Catálogo físico (PDF):</strong> capa + todos os produtos
            ativos, organizados por categoria, com QR code em cada um levando
            direto pra página da oferta — pra imprimir e entregar pra quem
            prefere ver em papel. Vem sempre com os preços de agora. Com
            muitos produtos, baixar a foto de cada um pode demorar ou até
            falhar no servidor — se acontecer, usa a versão &quot;sem
            fotos&quot; (bem mais rápida e confiável; os QR codes e preços
            continuam todos lá). Tem também o &quot;livreto&quot;: só os
            produtos com desconto de verdade, já vem pronto no formato final
            de impressão — sem precisar achar nenhuma opção especial de
            impressora ou do Adobe. É só imprimir frente e verso na ordem
            normal, dobrar tudo ao meio e grampear na dobra — vira uma
            revista só, de uma vez. Com muita folha junta a borda aberta
            (lado oposto à dobra) pode sair um pouco em degrau — é o papel
            de fora precisando &quot;abraçar&quot; o miolo, normal em
            qualquer revista com grampo; se incomodar, dá pra acertar com
            régua e estilete depois de grampeado, sem precisar de
            guilhotina.{" "}
            <strong>
              Por enquanto os produtos do Magalu não entram no catálogo
              (continuam no site normal) — a foto deles trava no servidor; só
              volta a aparecer aqui depois que essas fotos forem guardadas na
              mão, ali em cima.
            </strong>
          </p>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => handleDownloadCatalog(true)}
              disabled={downloadingCatalog}
              className="rounded-lg px-4 py-2 font-medium border border-[#16181b]/15 text-[#16181b] hover:bg-[#16181b]/5 disabled:opacity-60"
            >
              {downloadingCatalog ? "Gerando..." : "Baixar catálogo com fotos (PDF)"}
            </button>
            <button
              onClick={() => handleDownloadCatalog(false)}
              disabled={downloadingCatalog}
              className="rounded-lg px-4 py-2 font-medium border border-[#16181b]/15 text-[#16181b] hover:bg-[#16181b]/5 disabled:opacity-60"
            >
              {downloadingCatalog ? "Gerando..." : "Baixar sem fotos (mais rápido)"}
            </button>
            <button
              onClick={() => handleDownloadCatalog(true, "livreto")}
              disabled={downloadingCatalog}
              className="rounded-lg px-4 py-2 font-medium border border-[#c2750a]/40 bg-[#c2750a]/10 text-[#16181b] hover:bg-[#c2750a]/15 disabled:opacity-60"
            >
              {downloadingCatalog ? "Gerando..." : "Baixar livreto pra imprimir (A5)"}
            </button>
          </div>
          <div className="border-t border-[#16181b]/10 pt-3 flex flex-col gap-2">
            <p className="text-sm text-[#16181b]/92">
              <strong>Prefere imprimir em 2 etapas bem separadas</strong> (em
              vez de confiar que a impressora alterna frente/verso
              sozinha)? Baixa o PASSO 1, imprime TODAS as folhas dele de
              uma vez. Depois pega a pilha inteira do jeito que saiu da
              impressora (sem embaralhar as folhas), vira ela toda de uma
              vez só e coloca de volta na bandeja. Baixa o PASSO 2 e
              imprime por cima dessa mesma pilha.{" "}
              <strong>
                Cada impressora vira a folha de um jeito — antes de
                imprimir tudo, testa só com 1 ou 2 folhas pra conferir se o
                verso sai do lado certo e não de cabeça pra baixo.
              </strong>
            </p>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => handleDownloadCatalog(true, "livreto", "frente")}
                disabled={downloadingCatalog}
                className="rounded-lg px-4 py-2 font-medium border border-[#2a6df0]/40 bg-[#2a6df0]/10 text-[#16181b] hover:bg-[#2a6df0]/15 disabled:opacity-60"
              >
                {downloadingCatalog ? "Gerando..." : "PASSO 1: baixar frentes"}
              </button>
              <button
                onClick={() => handleDownloadCatalog(true, "livreto", "verso")}
                disabled={downloadingCatalog}
                className="rounded-lg px-4 py-2 font-medium border border-[#2a6df0]/40 bg-[#2a6df0]/10 text-[#16181b] hover:bg-[#2a6df0]/15 disabled:opacity-60"
              >
                {downloadingCatalog ? "Gerando..." : "PASSO 2: baixar versos"}
              </button>
            </div>
          </div>
          {catalogMsg && (
            <p className="text-sm text-[#16181b]/92 whitespace-pre-line">{catalogMsg}</p>
          )}
        </div>
        {diagnosticsMsg && (
          <p className="text-sm text-[#16181b]/92">{diagnosticsMsg}</p>
        )}
        {diagnostics && diagnostics.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 max-h-96 overflow-y-auto rounded-lg border border-[#16181b]/10 p-2">
              {diagnostics.map((d) => (
                <label
                  key={d.id}
                  className="flex items-start gap-2.5 rounded-lg p-2 hover:bg-[#16181b]/5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedDiagnosticIds.has(d.id)}
                    onChange={() => toggleDiagnosticSelected(d.id)}
                    className="mt-1 shrink-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[#16181b] font-medium">{d.title}</span>
                      {d.reasons.includes("duplicada") && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-amber-100 text-amber-700">
                          Duplicada
                        </span>
                      )}
                      {d.reasons.includes("nao-sincronizada") && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-red-100 text-red-700">
                          Não aparece no ar
                        </span>
                      )}
                      {d.reasons.includes("dados-invalidos") && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-purple-100 text-purple-700">
                          Dado suspeito
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-[#16181b]/92 mt-0.5">
                      R$ {d.priceNew.toFixed(2)} · {d.category}
                      {d.keepInstead && " · mantendo a cópia mais antiga"}
                    </span>
                    {d.details && d.details.length > 0 && (
                      <span className="block text-xs text-purple-700 mt-0.5">
                        {d.details.join(" · ")}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
            <button
              onClick={handlePurgeSelectedDiagnostics}
              disabled={purgingDiagnostics || selectedDiagnosticIds.size === 0}
              className="rounded-lg px-4 py-2 font-medium border border-red-600 text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:hover:bg-transparent self-start"
            >
              {purgingDiagnostics
                ? "Excluindo..."
                : `Excluir selecionadas (${selectedDiagnosticIds.size})`}
            </button>
          </div>
        )}
        {ghostFileEntries !== null && (
          <div className="border-t border-[#16181b]/10 pt-3 flex flex-col gap-2">
            <p className="text-sm text-[#16181b]/92">
              <strong>Peso morto no histórico:</strong> {ghostFileEntries.length === 0
                ? "nenhuma — o arquivo não tem nada apagado sobrando."
                : `${ghostFileEntries.length} oferta(s) já apagada(s) de vez do ar há algum tempo, mas que ainda continuam escritas no arquivo histórico à toa (não aparecem no site, não afetam nada — é só limpeza).`}
            </p>
            {ghostFileEntries.length > 0 && (
              <>
                <div className="max-h-40 overflow-y-auto rounded-lg border border-[#16181b]/10 p-2 text-xs text-[#16181b]/92">
                  {ghostFileEntries.map((g) => (
                    <div key={g.id}>
                      {g.id} — {g.title}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const list = ghostFileEntries.map((g) => g.id).join(", ");
                    navigator.clipboard?.writeText(list);
                  }}
                  className="rounded-lg px-4 py-2 font-medium border border-[#16181b]/15 text-[#16181b] hover:bg-[#16181b]/5 self-start"
                >
                  Copiar lista de ids
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {offerGroups.map((group) => {
          const isOpen = openOfferGroup === group.name;
          return (
            <div key={group.name} className="offer-card rounded-lg p-3">
              <button
                type="button"
                onClick={() =>
                  setOpenOfferGroup((current) => (current === group.name ? null : group.name))
                }
                className="w-full cursor-pointer flex items-center gap-2.5 rounded-lg -m-1 p-1 hover:bg-[#16181b]/5"
              >
                <span
                  className={`inline-flex items-center justify-center shrink-0 w-7 h-7 rounded-full bg-[color:var(--theme-primary)]/12 text-[color:var(--theme-primary)] transition-transform ${isOpen ? "rotate-90" : ""}`}
                  aria-hidden="true"
                >
                  ▶
                </span>
                <span className="text-base sm:text-lg font-bold text-[#16181b]">{group.name}</span>
                <span className="text-sm font-semibold text-[#16181b]/92">
                  ({group.items.length} {group.items.length === 1 ? "oferta" : "ofertas"})
                </span>
              </button>
              {isOpen && (
                <div className="flex flex-col gap-2.5 mt-3">
                  {group.items.map((o) => {
                    const isExpanded = expandedOfferId === o.id;
                    const discount =
                      o.priceOld && o.priceOld > o.priceNew
                        ? Math.round(100 - (o.priceNew / o.priceOld) * 100)
                        : null;
                    return (
                      <div
                        key={o.id}
                        className="rounded-lg border border-[#16181b]/10 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOfferId((current) => (current === o.id ? null : o.id))
                          }
                          className="w-full p-3 flex items-center justify-between gap-3 text-left"
                        >
                          <div className="min-w-0">
                            <p className="text-[#16181b] font-medium truncate flex items-center gap-2">
                              {o.title}
                              {isOfferExpired(o) && (
                                <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2 py-0.5 bg-red-100 text-red-700">
                                  Expirada
                                </span>
                              )}
                            </p>
                            <p className="text-sm text-[#16181b]/92">
                              R$ {o.priceNew.toFixed(2)}
                              {o.priceOld ? ` (de R$ ${o.priceOld.toFixed(2)})` : ""}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 inline-block transition-transform text-[#16181b]/92 ${isExpanded ? "rotate-90" : ""}`}
                            aria-hidden="true"
                          >
                            ▶
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="px-3 pb-3 flex flex-col gap-3 border-t border-[#16181b]/10 pt-3">
                            {/* Prévia igual à vitrine, pra conferir como o anúncio tá ficando pro cliente */}
                            <div className="flex gap-3">
                              <div className="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-[#16181b]/5">
                                {o.imageUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={o.imageUrl}
                                    alt={o.title}
                                    className="w-full h-full object-contain p-1"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[10px] text-[#16181b]/92">
                                    sem imagem
                                  </div>
                                )}
                                {discount !== null && (
                                  <span className="absolute top-1 right-1 bg-accent text-white text-[10px] font-extrabold rounded-full px-1.5 py-0.5">
                                    -{discount}%
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0 flex flex-col gap-0.5">
                                <p className="text-[#16181b] text-sm font-semibold leading-snug line-clamp-2">
                                  {o.title}
                                </p>
                                {o.priceOld && (
                                  <span className="text-[#16181b]/92 text-xs line-through">
                                    R$ {o.priceOld.toFixed(2)}
                                  </span>
                                )}
                                <span className="text-accent text-base font-extrabold">
                                  R$ {o.priceNew.toFixed(2)}
                                </span>
                                <a
                                  href={o.affiliateUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-[#16181b]/92 underline truncate max-w-[220px]"
                                >
                                  {o.affiliateUrl}
                                </a>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => handleEdit(o)}
                                className="text-[#16181b]/92 hover:text-[#16181b] text-sm font-medium"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => handleDelete(o.id, o.title)}
                                className="text-red-600 hover:text-red-500 text-sm font-medium"
                              >
                                Remover
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        {offers.length === 0 && (
          <p className="text-[#16181b]/92 text-sm">Nenhuma oferta cadastrada ainda.</p>
        )}
      </div>
      </div>
      </div>
    </div>
  );
}
