"use client";

import { useEffect, useState } from "react";
import type { Offer } from "@/lib/offers";
import type { StatsSummary } from "@/lib/stats";
import type { Subscriber } from "@/lib/subscribers";
import type { VipReferralReward, VipSearchRequest, VipStatus } from "@/lib/vip";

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
  { value: "celular", label: "Celular" },
  { value: "notebook", label: "Notebook" },
  { value: "eletrodomestico", label: "Eletrodoméstico" },
  { value: "casa", label: "Casa, Cama e Banho" },
  { value: "outro", label: "Outro" },
];

const EMPTY_FORM = {
  title: "",
  category: "outro" as Offer["category"],
  priceOld: "",
  priceNew: "",
  imageUrl: "",
  affiliateUrl: "",
  tagsInput: "",
};

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkMsg, setBulkMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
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
  }

  async function handleResolveSearchRequest(id: string) {
    await fetch("/api/admin/vip", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify({ id }),
    });
    await loadVip();
  }

  useEffect(() => {
    if (unlocked) {
      loadOffers();
      loadStats();
      loadSubscribers();
      loadVip();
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
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          ...form,
          priceOld: form.priceOld ? Number(form.priceOld) : null,
          priceNew: Number(form.priceNew),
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

  if (!unlocked) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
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

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-[#16181b]">Painel de ofertas</h1>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[#16181b] font-semibold">Estatísticas do site</h2>
          <button
            onClick={loadStats}
            className="text-xs text-[#16181b]/60 hover:text-[#16181b]/80"
          >
            Atualizar
          </button>
        </div>

        {!stats && <p className="text-[#16181b]/60 text-sm">Carregando...</p>}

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
                <p className="text-[#16181b]/60 text-xs">Visitas (hoje)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.viewsToday}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/60 text-xs">Visitas (total)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.totalViews}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/60 text-xs">Cliques em ofertas (hoje)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.clicksToday}</p>
              </div>
              <div className="rounded-lg bg-[#16181b]/5 border border-[#16181b]/10 p-3">
                <p className="text-[#16181b]/60 text-xs">Cliques em ofertas (total)</p>
                <p className="text-[#16181b] text-xl font-bold">{stats.totalClicks}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-[#16181b]/70 text-sm font-semibold mb-2">
                  De onde vieram os visitantes
                </h3>
                {stats.topReferrers.length === 0 && (
                  <p className="text-[#16181b]/55 text-sm">Sem dados ainda.</p>
                )}
                <ul className="flex flex-col gap-1">
                  {stats.topReferrers.map((r) => (
                    <li
                      key={r.label}
                      className="flex items-center justify-between text-sm text-[#16181b]/80"
                    >
                      <span>{r.label}</span>
                      <span className="text-[#16181b]/60">{r.count}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-[#16181b]/70 text-sm font-semibold mb-2">
                  Ofertas mais clicadas
                </h3>
                {stats.topOffers.length === 0 && (
                  <p className="text-[#16181b]/55 text-sm">Sem dados ainda.</p>
                )}
                <ul className="flex flex-col gap-1">
                  {stats.topOffers.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between gap-3 text-sm text-[#16181b]/80"
                    >
                      <span className="truncate">{o.title}</span>
                      <span className="text-[#16181b]/60 shrink-0">{o.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[#16181b] font-semibold">
            Interessados em ofertas{" "}
            <span className="text-[#16181b]/50 font-normal text-sm">
              ({subscribers?.length ?? 0})
            </span>
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={loadSubscribers}
              className="text-xs text-[#16181b]/60 hover:text-[#16181b]/80"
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
        <p className="text-[#16181b]/55 text-xs leading-relaxed">
          Pessoas que deixaram e-mail ou WhatsApp no site pra receber aviso de ofertas
          relâmpago. Exporta em CSV pra usar numa lista de transmissão do WhatsApp ou
          numa ferramenta de e-mail marketing.
        </p>
        {subscribers && subscribers.length > 0 && (
          <ul className="flex flex-col gap-1 max-h-48 overflow-y-auto text-sm">
            {subscribers.slice(0, 20).map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 text-[#16181b]/80 border-b border-[#16181b]/5 py-1 last:border-0"
              >
                <span className="truncate">{s.email ?? s.whatsapp}</span>
                <span className="text-[#16181b]/45 text-xs shrink-0">
                  {new Date(s.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Notificação push (promoção relâmpago)</h2>
        <p className="text-[#16181b]/55 text-xs leading-relaxed">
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
          {pushResult && <span className="text-xs text-[#16181b]/60">{pushResult}</span>}
        </div>
      </div>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Clickbaixo VIP</h2>

        <div>
          <h3 className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-2">
            Buscas personalizadas pendentes
          </h3>
          {!vipSearchRequests || vipSearchRequests.filter((r) => r.status === "pendente").length === 0 ? (
            <p className="text-[#16181b]/50 text-xs">Nenhum pedido pendente.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {vipSearchRequests
                .filter((r) => r.status === "pendente")
                .map((r) => (
                  <li key={r.id} className="rounded-lg border border-[#16181b]/10 p-3 text-xs">
                    <p className="font-semibold text-[#16181b]">{r.name} · {r.email}</p>
                    <p className="text-[#16181b]/70 mt-1">{r.oQueProcura}</p>
                    {r.faixaPreco && <p className="text-[#16181b]/55 mt-0.5">Faixa: {r.faixaPreco}</p>}
                    {r.observacoes && <p className="text-[#16181b]/55 mt-0.5">Obs: {r.observacoes}</p>}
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
          <h3 className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-2 mt-2">
            Assinantes ({vipAccounts?.length ?? 0})
          </h3>
          {!vipAccounts || vipAccounts.length === 0 ? (
            <p className="text-[#16181b]/50 text-xs">Nenhum assinante ainda.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {vipAccounts.map((a) => (
                <li key={a.email} className="text-xs text-[#16181b]/80 flex justify-between gap-2">
                  <span>
                    {a.name} · {a.email}
                    {a.referredBy && (
                      <span className="text-[#16181b]/45"> (indicado por {a.referredBy})</span>
                    )}
                  </span>
                  <span className="font-semibold shrink-0">{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-[#16181b]/70 text-xs font-semibold uppercase tracking-wide mb-2 mt-2">
            Indicações ({vipReferralRewards?.length ?? 0})
          </h3>
          {!vipReferralRewards || vipReferralRewards.length === 0 ? (
            <p className="text-[#16181b]/50 text-xs">Nenhuma indicação convertida ainda.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {vipReferralRewards.map((r) => (
                <li key={r.id} className="text-xs text-[#16181b]/80 flex justify-between gap-2">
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
          placeholder="Preço atual"
          value={form.priceNew}
          onChange={(e) => setForm({ ...form, priceNew: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b]"
        />
        <input
          required
          placeholder="Link de afiliado (Amazon SiteStripe)"
          value={form.affiliateUrl}
          onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })}
          className="rounded-lg bg-white border border-[#16181b]/15 px-3 py-2 text-[#16181b] sm:col-span-2"
        />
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
              className="rounded-lg px-4 py-2 font-medium text-[#16181b]/65 hover:text-[#16181b] border border-[#16181b]/15"
            >
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      <div className="offer-card rounded-xl p-5 flex flex-col gap-3">
        <h2 className="text-[#16181b] font-semibold">Importar vários de uma vez</h2>
        <p className="text-sm text-[#16181b]/65">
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

      <div className="flex flex-col gap-3">
        {offers.map((o) => (
          <div
            key={o.id}
            className="offer-card rounded-lg p-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[#16181b] font-medium truncate">{o.title}</p>
              <p className="text-sm text-[#16181b]/65">
                R$ {o.priceNew.toFixed(2)}
                {o.priceOld ? ` (de R$ ${o.priceOld.toFixed(2)})` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => handleEdit(o)}
                className="text-[#16181b]/65 hover:text-[#16181b] text-sm"
              >
                Editar
              </button>
              <button
                onClick={() => handleDelete(o.id, o.title)}
                className="text-red-600 hover:text-red-500 text-sm"
              >
                Remover
              </button>
            </div>
          </div>
        ))}
        {offers.length === 0 && (
          <p className="text-[#16181b]/60 text-sm">Nenhuma oferta cadastrada ainda.</p>
        )}
      </div>
    </div>
  );
}
