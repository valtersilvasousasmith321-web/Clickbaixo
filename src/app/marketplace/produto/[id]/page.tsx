"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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

function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
}

type LoadState = "loading" | "not-found" | "ready";
type CheckoutState = "idle" | "loading" | "pix" | "error";

export default function ProdutoCheckoutPage() {
  const params = useParams<{ id: string }>();
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [product, setProduct] = useState<Product | null>(null);
  const [sellerName, setSellerName] = useState("");

  const [form, setForm] = useState({ buyerName: "", buyerPhone: "", buyerEmail: "" });
  const [checkoutState, setCheckoutState] = useState<CheckoutState>("idle");
  const [error, setError] = useState("");
  const [pix, setPix] = useState<{ qrCodeBase64: string; copiaECola: string } | null>(null);
  const [pixCopied, setPixCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/marketplace/products/${params.id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setProduct(data.product);
        setSellerName(data.sellerName);
        setLoadState("ready");
      })
      .catch(() => setLoadState("not-found"));
  }, [params.id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setCheckoutState("loading");
    setError("");
    try {
      const res = await fetch("/api/marketplace/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: params.id, ...form }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCheckoutState("error");
        setError(data.error ?? "Não deu pra gerar o Pix agora.");
        return;
      }
      setPix(data.pix);
      setCheckoutState("pix");
    } catch {
      setCheckoutState("error");
      setError("Não deu pra gerar o Pix agora. Tenta de novo.");
    }
  }

  if (loadState === "loading") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <p className="text-[#16181b]/50 text-sm">Carregando…</p>
        </main>
      </div>
    );
  }

  if (loadState === "not-found" || !product) {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-16 text-center">
          <h1 className="text-xl font-extrabold text-[#16181b]">Produto não encontrado</h1>
          <Link href="/marketplace" className="mt-6 text-sm font-semibold text-[var(--theme-primary)] hover:underline">
            Voltar pro marketplace →
          </Link>
        </main>
      </div>
    );
  }

  if (checkoutState === "pix" && pix) {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full text-center">
          <h1 className="text-2xl font-extrabold text-[#16181b]">Falta só pagar o Pix</h1>
          <p className="text-[#16181b]/60 text-sm mt-2">
            Assim que o pagamento cair, o pedido é confirmado. O valor só é repassado ao vendedor
            depois que a gente confirmar a entrega — compra protegida.
          </p>

          <div className="mt-6 rounded-2xl border border-[#16181b]/10 p-4 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- imagem base64 vinda direto da API do Mercado Pago, não é um asset do Next */}
            <img
              src={`data:image/png;base64,${pix.qrCodeBase64}`}
              alt="QR code do Pix"
              width={220}
              height={220}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(pix.copiaECola);
              setPixCopied(true);
              setTimeout(() => setPixCopied(false), 2000);
            }}
            className="btn-primary mt-4 rounded-full px-5 py-2.5 text-sm font-bold"
          >
            {pixCopied ? "Copiado ✓" : "Copiar código Pix"}
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 px-4 py-10 max-w-3xl mx-auto w-full grid sm:grid-cols-2 gap-8">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- URL arbitrária enviada pelo vendedor */}
          <img src={product.imageUrl} alt={product.title} className="w-full rounded-xl object-cover" />
          <h1 className="text-xl font-extrabold text-[#16181b] mt-4">{product.title}</h1>
          <p className="text-[#16181b]/60 text-sm mt-1">{product.description}</p>
          <p className="text-[#16181b]/45 text-xs mt-2">Vendido por {sellerName}</p>
          <p className="text-accent text-2xl font-extrabold mt-3">{formatBRL(product.price)}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#16181b]">Seus dados pra comprar</h2>
          <input
            required
            placeholder="Seu nome completo"
            value={form.buyerName}
            onChange={(e) => setForm({ ...form, buyerName: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Seu WhatsApp (com DDD)"
            value={form.buyerPhone}
            onChange={(e) => setForm({ ...form, buyerPhone: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Seu e-mail"
            value={form.buyerEmail}
            onChange={(e) => setForm({ ...form, buyerEmail: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />

          {checkoutState === "error" && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={checkoutState === "loading"}
            className="btn-primary mt-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
          >
            {checkoutState === "loading" ? "Gerando Pix…" : "Comprar com Pix"}
          </button>
          <p className="text-[#16181b]/45 text-xs text-center mt-2">
            Compra protegida: o vendedor só recebe depois que a entrega for confirmada.
          </p>
        </form>
      </main>
    </div>
  );
}
