"use client";

import { useEffect, useState } from "react";
import type { Offer } from "@/lib/offers";

const CATEGORIES: { value: Offer["category"]; label: string }[] = [
  { value: "tv", label: "TV" },
  { value: "celular", label: "Celular" },
  { value: "notebook", label: "Notebook" },
  { value: "eletrodomestico", label: "Eletrodoméstico" },
  { value: "outro", label: "Outro" },
];

const EMPTY_FORM = {
  title: "",
  category: "outro" as Offer["category"],
  priceOld: "",
  priceNew: "",
  imageUrl: "",
  affiliateUrl: "",
};

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadOffers() {
    const res = await fetch("/api/offers");
    const data = await res.json();
    setOffers(data);
  }

  useEffect(() => {
    if (unlocked) loadOffers();
  }, [unlocked]);

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    // Gate simples de MVP — troca por autenticação de verdade quando o
    // painel passar a rodar com banco de dados (Supabase).
    if (passwordInput === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      setUnlocked(true);
    } else {
      setError("Senha incorreta");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          priceOld: form.priceOld ? Number(form.priceOld) : null,
          priceNew: Number(form.priceNew),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao salvar");
      }
      setForm(EMPTY_FORM);
      await loadOffers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/offers/${id}`, { method: "DELETE" });
    await loadOffers();
  }

  if (!unlocked) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="offer-card w-full max-w-sm rounded-xl p-6 flex flex-col gap-4"
        >
          <h1 className="text-xl font-semibold text-white">Painel Clickbaixo</h1>
          <input
            type="password"
            placeholder="Senha de admin"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white outline-none focus:border-[var(--theme-primary)]"
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button type="submit" className="btn-primary rounded-lg px-4 py-2 font-medium">
            Entrar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto w-full flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-white">Painel de ofertas</h1>

      <form
        onSubmit={handleSubmit}
        className="offer-card rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <input
          required
          placeholder="Título da oferta"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white sm:col-span-2"
        />
        <select
          value={form.category}
          onChange={(e) =>
            setForm({ ...form, category: e.target.value as Offer["category"] })
          }
          className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white"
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
          className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Preço antigo (opcional)"
          value={form.priceOld}
          onChange={(e) => setForm({ ...form, priceOld: e.target.value })}
          className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white"
        />
        <input
          required
          type="number"
          step="0.01"
          placeholder="Preço atual"
          value={form.priceNew}
          onChange={(e) => setForm({ ...form, priceNew: e.target.value })}
          className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white"
        />
        <input
          required
          placeholder="Link de afiliado (Amazon SiteStripe)"
          value={form.affiliateUrl}
          onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })}
          className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-white sm:col-span-2"
        />
        {error && <p className="text-red-400 text-sm sm:col-span-2">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="btn-primary rounded-lg px-4 py-2 font-medium sm:col-span-2 disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Adicionar oferta"}
        </button>
      </form>

      <div className="flex flex-col gap-3">
        {offers.map((o) => (
          <div
            key={o.id}
            className="offer-card rounded-lg p-3 flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-white font-medium">{o.title}</p>
              <p className="text-sm text-white/60">
                R$ {o.priceNew.toFixed(2)}
                {o.priceOld ? ` (de R$ ${o.priceOld.toFixed(2)})` : ""}
              </p>
            </div>
            <button
              onClick={() => handleDelete(o.id)}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Remover
            </button>
          </div>
        ))}
        {offers.length === 0 && (
          <p className="text-white/50 text-sm">Nenhuma oferta cadastrada ainda.</p>
        )}
      </div>
    </div>
  );
}
