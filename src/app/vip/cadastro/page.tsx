"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type Status = "idle" | "loading" | "pix" | "error";

function Nav() {
  return (
    <nav className="site-nav sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
        <Link href="/" className="font-extrabold text-white text-lg shrink-0">
          Click<span className="text-accent">baixo</span>
        </Link>
      </div>
    </nav>
  );
}

export default function VipCadastroPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [pix, setPix] = useState<{ qrCodeImage: string; copiaECola: string } | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", cpfCnpj: "", password: "" });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/vip/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Não deu pra criar a assinatura agora.");
        return;
      }
      if (data.pix) setPix(data.pix);
      setStatus("pix");
    } catch {
      setStatus("error");
      setError("Não deu pra criar a assinatura agora. Tenta de novo.");
    }
  }

  if (status === "pix") {
    return (
      <div className="flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full text-center">
          <h1 className="text-2xl font-extrabold text-[#16181b]">Falta só pagar o Pix</h1>
          <p className="text-[#16181b]/60 text-sm mt-2">
            Assim que o pagamento cair, sua conta VIP é ativada automaticamente.
          </p>

          {pix ? (
            <>
              <div className="mt-6 rounded-2xl border border-[#16181b]/10 p-4 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element -- imagem base64 vinda direto da API do Asaas, não é um asset do Next */}
                <img
                  src={`data:image/png;base64,${pix.qrCodeImage}`}
                  alt="QR code do Pix"
                  width={220}
                  height={220}
                />
              </div>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(pix.copiaECola)}
                className="btn-primary mt-4 rounded-full px-5 py-2.5 text-sm font-bold"
              >
                Copiar código Pix
              </button>
            </>
          ) : (
            <p className="text-[#16181b]/60 text-sm mt-4">
              Entre na sua área VIP pra ver o código Pix da sua assinatura.
            </p>
          )}

          <Link
            href="/vip/entrar"
            className="mt-8 text-sm font-semibold text-[var(--theme-primary)] hover:underline"
          >
            Ir pra área VIP →
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-[#16181b] text-center">Assinar Clickbaixo VIP</h1>
        <p className="text-[#16181b]/60 text-sm mt-2 text-center">
          R$9,90/mês via Pix — cancele quando quiser.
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
            type="email"
            placeholder="Seu e-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Seu WhatsApp (com DDD)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Seu CPF"
            value={form.cpfCnpj}
            onChange={(e) => setForm({ ...form, cpfCnpj: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Crie uma senha"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 px-4 py-2.5 text-sm"
          />

          {status === "error" && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={status === "loading"}
            className="btn-primary mt-2 rounded-full py-3 text-sm font-bold disabled:opacity-60"
          >
            {status === "loading" ? "Criando assinatura…" : "Continuar pro pagamento"}
          </button>
        </form>

        <p className="text-[#16181b]/45 text-xs mt-6 text-center">
          O CPF é exigido pelo Asaas (nosso parceiro de pagamento) pra gerar a cobrança Pix.
        </p>
      </main>
    </div>
  );
}
