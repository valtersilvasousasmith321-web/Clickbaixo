"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { GiftIcon, BrandMarkIcon } from "@/components/icons";

type Status = "idle" | "loading" | "pix" | "error";

// Mesma promoção de Natal de src/lib/vip.ts (preço real cobrado no
// servidor), só que repetida aqui em vez de importada: esse componente é
// client-side ("use client") e lib/vip.ts puxa @upstash/redis + crypto do
// Node, que não rodam no navegador. Se mudar a janela/preço lá, espelhar
// aqui também.
const CHRISTMAS_PROMO_PRICE = 1.99;
const CHRISTMAS_PROMO_START = new Date("2026-12-11T00:00:00-03:00");
const CHRISTMAS_PROMO_END = new Date("2026-12-25T23:59:59-03:00");
function isChristmasPromoActive(): boolean {
  const now = new Date();
  return now >= CHRISTMAS_PROMO_START && now <= CHRISTMAS_PROMO_END;
}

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

export default function VipCadastroPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [pix, setPix] = useState<{ qrCodeImage: string; copiaECola: string } | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", cpfCnpj: "", password: "" });

  // Lê ?ref=CODIGO da URL pra atribuir o cadastro a quem indicou (programa
  // "indique e ganhe"). Lido direto de window.location em vez de
  // useSearchParams pra não precisar de um boundary de Suspense nessa
  // página, que hoje é renderizada estática.
  const [referralCode, setReferralCode] = useState("");
  useEffect(() => {
    Promise.resolve().then(() => {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) setReferralCode(ref.trim());
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/vip/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, referralCode }),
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
      <div className="vip-page-bg flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full text-center">
          <h1 className="text-2xl font-extrabold text-white">Falta só pagar o Pix</h1>
          <p className="text-white/55 text-sm mt-2">
            Assim que o pagamento cair, sua conta VIP é ativada automaticamente.
          </p>

          {pix ? (
            <>
              <div className="vip-panel mt-6 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- imagem base64 vinda direto da API do Mercado Pago, não é um asset do Next */}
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
                className="btn-vip-gold mt-4 rounded-full px-5 py-2.5 text-sm font-extrabold"
              >
                Copiar código Pix
              </button>
            </>
          ) : (
            <p className="text-white/55 text-sm mt-4">
              Entre na sua área VIP pra ver o código Pix da sua assinatura.
            </p>
          )}

          <Link
            href="/vip/entrar"
            className="mt-8 text-sm font-semibold text-[#ffd166] hover:underline"
          >
            Ir pra área VIP →
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="vip-page-bg flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col items-center px-4 py-14 max-w-md mx-auto w-full">
        <h1 className="text-2xl font-extrabold text-white text-center">Assinar Clickbaixo VIP</h1>
        {isChristmasPromoActive() ? (
          <p className="text-white/55 text-sm mt-2 text-center">
            🎄 1º mês por <span className="text-white font-bold">R${CHRISTMAS_PROMO_PRICE.toFixed(2).replace(".", ",")}</span>, depois R$9,90/mês via Pix — cancele quando quiser.
          </p>
        ) : (
          <p className="text-white/55 text-sm mt-2 text-center">
            R$9,90/mês via Pix — cancele quando quiser.
          </p>
        )}

        {referralCode && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-400/10 border border-emerald-400/30 rounded-full px-3 py-1.5">
            <GiftIcon className="w-3.5 h-3.5 shrink-0" />
            Convite de indicação aplicado — vocês dois ganham 1 mês grátis
          </p>
        )}

        <form onSubmit={handleSubmit} className="vip-panel mt-6 w-full flex flex-col gap-3 p-5">
          <input
            required
            placeholder="Seu nome completo"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Seu e-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Seu WhatsApp (com DDD)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Seu CPF"
            value={form.cpfCnpj}
            onChange={(e) => setForm({ ...form, cpfCnpj: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Crie uma senha"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="rounded-lg border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm"
          />

          {status === "error" && <p className="text-xs font-semibold text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={status === "loading"}
            className="btn-vip-gold mt-2 rounded-full py-3 text-sm font-extrabold disabled:opacity-60"
          >
            {status === "loading" ? "Criando assinatura…" : "Continuar pro pagamento"}
          </button>
        </form>

        <p className="text-white/40 text-xs mt-6 text-center">
          O CPF é exigido pelo Mercado Pago (nosso parceiro de pagamento) pra gerar a cobrança Pix.
        </p>
      </main>
    </div>
  );
}
