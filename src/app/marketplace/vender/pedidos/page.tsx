"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

interface Order {
  id: string;
  productTitle: string;
  saleValue: number;
  sellerPayout: number;
  buyerName: string;
  buyerPhone: string;
  status: "pago_aguardando_entrega" | "entrega_confirmada" | "repassado" | "cancelado";
  paidAt?: string;
}

type LoadState = "loading" | "not-found" | "ready";

export default function PedidosDoVendedorPage() {
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [sellerName, setSellerName] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [sellerId, setSellerId] = useState("");

  useEffect(() => {
    Promise.resolve().then(async () => {
      const sellerId = new URLSearchParams(window.location.search).get("seller")?.trim() ?? "";
      if (!sellerId) {
        setLoadState("not-found");
        return;
      }
      setSellerId(sellerId);
      try {
        const res = await fetch(`/api/marketplace/orders?seller=${encodeURIComponent(sellerId)}`);
        if (!res.ok) {
          setLoadState("not-found");
          return;
        }
        const data = await res.json();
        setSellerName(data.sellerName);
        setOrders(data.orders);
        setLoadState("ready");
      } catch {
        setLoadState("not-found");
      }
    });
  }, []);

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

  if (loadState === "not-found") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-16 text-center">
          <h1 className="text-xl font-extrabold text-[#16181b]">Link inválido</h1>
          <p className="text-[#16181b]/60 text-sm mt-3">Confira o link que você recebeu e tente de novo.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 px-4 py-10 max-w-2xl mx-auto w-full">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h1 className="text-xl font-extrabold text-[#16181b]">Olá, {sellerName}! Seus pedidos</h1>
          <Link
            href={`/marketplace/vender/produtos?seller=${encodeURIComponent(sellerId)}`}
            className="text-xs font-semibold text-[var(--theme-primary)] hover:underline shrink-0"
          >
            Cadastrar novo produto →
          </Link>
        </div>
        <p className="text-[#16181b]/60 text-sm mt-2">
          Combine a entrega direto com o comprador pelo WhatsApp abaixo. O repasse da sua parte só
          acontece depois que a entrega for confirmada pelo Clickbaixo.
        </p>

        {orders.length === 0 ? (
          <p className="text-[#16181b]/50 text-sm mt-8 text-center">Nenhum pedido ainda.</p>
        ) : (
          <ul className="mt-6 flex flex-col gap-3">
            {orders.map((o) => (
              <li key={o.id} className="offer-card rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-[#16181b]">{o.productTitle}</p>
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${
                      o.status === "repassado"
                        ? "bg-emerald-50 text-emerald-700"
                        : o.status === "entrega_confirmada"
                          ? "bg-blue-50 text-blue-700"
                          : o.status === "cancelado"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {o.status === "pago_aguardando_entrega" && "Pago — combine a entrega"}
                    {o.status === "entrega_confirmada" && "Entrega confirmada — repasse a caminho"}
                    {o.status === "repassado" && "Repassado"}
                    {o.status === "cancelado" && "Cancelado"}
                  </span>
                </div>
                <p className="text-xs text-[#16181b]/60">
                  Comprador: <strong>{o.buyerName}</strong> ·{" "}
                  <a
                    href={`https://wa.me/55${o.buyerPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--theme-primary)] font-semibold hover:underline"
                  >
                    Chamar no WhatsApp
                  </a>
                </p>
                <p className="text-xs text-[#16181b]/60">
                  Venda: {formatBRL(o.saleValue)} · Sua parte: {formatBRL(o.sellerPayout)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
