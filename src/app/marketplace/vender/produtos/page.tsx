"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/categories";
import { BrandMarkIcon } from "@/components/icons";

function Nav() {
  return (
    <nav className="site-nav sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
        <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
          <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
        </Link>
      </div>
    </nav>
  );
}

type SellerState = "loading" | "not-found" | "pending" | "rejected" | "approved";

export default function ProdutosDoVendedorPage() {
  const [sellerId, setSellerId] = useState("");
  const [sellerState, setSellerState] = useState<SellerState>("loading");
  const [sellerName, setSellerName] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    category: CATEGORY_ORDER[0],
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.resolve().then(async () => {
      const id = new URLSearchParams(window.location.search).get("seller")?.trim() ?? "";
      setSellerId(id);
      if (!id) {
        setSellerState("not-found");
        return;
      }
      try {
        const res = await fetch(`/api/marketplace/sellers?id=${encodeURIComponent(id)}`);
        if (!res.ok) {
          setSellerState("not-found");
          return;
        }
        const data = await res.json();
        setSellerName(data.name);
        setSellerState(data.status);
      } catch {
        setSellerState("not-found");
      }
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/marketplace/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerId, ...form, price: Number(form.price.replace(",", ".")) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Não deu pra enviar o produto agora.");
        return;
      }
      setStatus("done");
      setForm({ title: "", description: "", price: "", imageUrl: "", category: CATEGORY_ORDER[0] });
    } catch {
      setStatus("error");
      setError("Não deu pra enviar o produto agora. Tenta de novo.");
    }
  }

  if (sellerState === "loading") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <p className="text-[#16181b]/50 text-sm">Carregando…</p>
        </main>
      </div>
    );
  }

  if (sellerState !== "approved") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-16 max-w-md mx-auto w-full text-center">
          <h1 className="text-xl font-extrabold text-[#16181b]">
            {sellerState === "not-found" && "Link inválido"}
            {sellerState === "pending" && "Seu cadastro ainda está em análise"}
            {sellerState === "rejected" && "Cadastro não aprovado"}
          </h1>
          <p className="text-[#16181b]/60 text-sm mt-3">
            {sellerState === "pending" &&
              "Assim que for aprovado, você recebe o aviso pelo WhatsApp e pode voltar aqui pra anunciar."}
            {sellerState === "not-found" && "Confira o link que você recebeu e tente de novo."}
            {sellerState === "rejected" &&
              "Fale com a gente pelo WhatsApp se quiser entender o motivo."}
          </p>
        </main>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-16 max-w-md mx-auto w-full text-center">
          <div className="text-4xl mb-3">✅</div>
          <h1 className="text-xl font-extrabold text-[#16181b]">Produto enviado!</h1>
          <p className="text-[#16181b]/60 text-sm mt-3">
            Ele fica em análise e aparece no marketplace assim que for aprovado.
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="btn-primary mt-6 rounded-full px-5 py-2.5 text-sm font-bold"
          >
            Cadastrar outro produto
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-[#16181b] text-center">
          Olá, {sellerName}! Anuncie um produto
        </h1>
        <p className="text-[#16181b]/60 text-sm mt-2 text-center">
          Cada produto passa por uma análise rápida antes de aparecer no marketplace.
        </p>
        <Link
          href={`/marketplace/vender/pedidos?seller=${encodeURIComponent(sellerId)}`}
          className="text-xs font-semibold text-[var(--theme-primary)] hover:underline mt-2"
        >
          Ver meus pedidos →
        </Link>

        <form onSubmit={handleSubmit} className="mt-6 w-full flex flex-col gap-3">
          <input
            required
            placeholder="Título do produto"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as typeof form.category })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm bg-white"
          >
            {CATEGORY_ORDER.map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
          <textarea
            required
            placeholder="Descrição do produto"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Preço (ex: 49,90)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="URL da foto do produto"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />

          {status === "error" && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={status === "loading"}
            className="btn-primary mt-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
          >
            {status === "loading" ? "Enviando…" : "Enviar produto pra análise"}
          </button>
        </form>
      </main>
    </div>
  );
}
