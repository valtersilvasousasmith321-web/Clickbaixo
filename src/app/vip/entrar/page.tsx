"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandMarkIcon } from "@/components/icons";

export default function VipEntrarPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/vip/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Não foi possível entrar.");
        setLoading(false);
        return;
      }
      router.push("/vip/area");
      router.refresh();
    } catch {
      setError("Não foi possível entrar. Tenta de novo.");
      setLoading(false);
    }
  }

  return (
    <div className="vip-page-bg flex-1 flex flex-col">
      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
        </div>
      </nav>
      <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-sm mx-auto w-full">
      <h1 className="text-2xl font-extrabold text-white text-center">Entrar na área VIP</h1>

      <form onSubmit={handleSubmit} className="vip-panel mt-6 w-full flex flex-col gap-3 p-5">
        <input
          required
          type="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
        />
        <input
          required
          type="password"
          placeholder="Sua senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
        />

        {error && <p className="text-xs font-semibold text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="btn-vip-gold mt-2 rounded-full py-3 text-sm font-extrabold disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <Link href="/vip/cadastro" className="mt-6 text-sm font-semibold text-[#ffd166] hover:underline">
        Ainda não sou VIP → assinar
      </Link>
      </main>
    </div>
  );
}
