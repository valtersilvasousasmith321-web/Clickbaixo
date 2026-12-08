"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { BrandMarkIcon } from "@/components/icons";

type Status = "idle" | "loading" | "done" | "error";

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

const EMPTY_FORM = {
  name: "",
  cpfCnpj: "",
  birthDate: "",
  email: "",
  whatsapp: "",
  pixKey: "",
  city: "",
  instagram: "",
  facebook: "",
};

export default function VenderNoMarketplacePage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/marketplace/sellers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Não deu pra enviar o cadastro agora.");
        return;
      }
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Não deu pra enviar o cadastro agora. Tenta de novo.");
    }
  }

  if (status === "done") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-16 max-w-md mx-auto w-full text-center">
          <div className="text-4xl mb-3">⏳</div>
          <h1 className="text-2xl font-extrabold text-[#16181b]">Cadastro enviado!</h1>
          <p className="text-[#16181b]/60 text-sm mt-3">
            Seu cadastro está <strong>em análise</strong>. A gente confere os dados e libera o
            acesso pra anunciar em até 3 dias úteis — muitas vezes bem mais rápido que isso.
          </p>
          <p className="text-[#16181b]/60 text-sm mt-2">
            Você recebe a confirmação pelo WhatsApp informado assim que for aprovado.
          </p>
          <Link href="/" className="mt-8 text-sm font-semibold text-[var(--theme-primary)] hover:underline">
            Voltar pro Clickbaixo →
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-[#16181b] text-center">
          Anuncie seus produtos no Clickbaixo
        </h1>
        <p className="text-[#16181b]/60 text-sm mt-2 text-center">
          Preencha seus dados pra criar seu perfil de vendedor. Todo cadastro passa por análise
          antes de poder anunciar.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 w-full flex flex-col gap-3">
          <input
            required
            placeholder="Seu nome completo"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="CPF ou CNPJ"
            value={form.cpfCnpj}
            onChange={(e) => setForm({ ...form, cpfCnpj: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <label className="text-xs font-semibold text-[#16181b]/60 -mb-2">Data de nascimento</label>
          <input
            required
            type="date"
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Seu e-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Seu WhatsApp (com DDD)"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Sua chave Pix (pra receber suas vendas)"
            value={form.pixKey}
            onChange={(e) => setForm({ ...form, pixKey: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Sua cidade (opcional)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Instagram (opcional, ex: @seuusuario)"
            value={form.instagram}
            onChange={(e) => setForm({ ...form, instagram: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            placeholder="Facebook (opcional, link do perfil)"
            value={form.facebook}
            onChange={(e) => setForm({ ...form, facebook: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />

          {status === "error" && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={status === "loading"}
            className="btn-primary mt-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
          >
            {status === "loading" ? "Enviando…" : "Enviar cadastro"}
          </button>
        </form>

        <p className="text-[#16181b]/45 text-xs mt-6 text-center">
          Pedimos CPF/CNPJ e data de nascimento pra dar mais segurança ao marketplace — esses
          dados nunca aparecem publicamente no seu perfil.
        </p>
      </main>
    </div>
  );
}
