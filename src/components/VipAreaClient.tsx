"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { subscribeToPush } from "@/lib/push-client";
import type { VipStatus } from "@/lib/vip";

const STATUS_LABEL: Record<VipStatus, string> = {
  pendente: "Pagamento pendente",
  ativo: "Ativo ✅",
  atrasado: "Pagamento atrasado",
  cancelado: "Cancelado",
};

interface Pix {
  qrCodeImage: string;
  copiaECola: string;
}

export default function VipAreaClient({
  name,
  email,
  status: initialStatus,
  referralCode,
}: {
  name: string;
  email: string;
  status: VipStatus;
  referralCode?: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<VipStatus>(initialStatus);
  const [pix, setPix] = useState<Pix | null>(null);
  const [copied, setCopied] = useState(false);

  const referralLink = referralCode
    ? `https://clickbaixo.com.br/vip/cadastro?ref=${referralCode}`
    : null;

  async function handleCopyReferralLink() {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const [pushStatus, setPushStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const [form, setForm] = useState({ oQueProcura: "", faixaPreco: "", observacoes: "" });
  const [searchStatus, setSearchStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    if (status !== "pendente") return;
    fetch("/api/vip/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.status) setStatus(data.status);
        if (data.pix) setPix(data.pix);
      })
      .catch(() => {});
  }, [status]);

  async function handleLogout() {
    await fetch("/api/vip/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleActivatePush() {
    setPushStatus("loading");
    const result = await subscribeToPush({ vip: true });
    setPushStatus(result === "subscribed" ? "done" : result === "denied" ? "error" : "error");
  }

  async function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setSearchStatus("loading");
    setSearchError("");
    try {
      const res = await fetch("/api/vip/busca", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSearchStatus("error");
        setSearchError(data.error ?? "Não deu pra enviar agora.");
        return;
      }
      setSearchStatus("done");
      setForm({ oQueProcura: "", faixaPreco: "", observacoes: "" });
    } catch {
      setSearchStatus("error");
      setSearchError("Não deu pra enviar agora. Tenta de novo.");
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="font-extrabold text-white text-lg shrink-0">
            Click<span className="text-accent">baixo</span>
          </Link>
        </div>
      </nav>
      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-xl mx-auto w-full pt-10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#16181b]">Olá, {name.split(" ")[0]} 👋</h1>
          <p className="text-[#16181b]/55 text-xs mt-1">{email}</p>
        </div>
        <button onClick={handleLogout} className="text-xs font-semibold text-[#16181b]/55 hover:underline shrink-0">
          Sair
        </button>
      </div>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#16181b]/5 px-3 py-1.5 text-xs font-bold text-[#16181b]">
        {STATUS_LABEL[status]}
      </div>

      {referralLink && (
        <section className="mt-5 rounded-2xl border border-[#16181b]/10 p-5 bg-white">
          <h2 className="font-bold text-sm text-[#16181b]">Indique e ganhe 🎁</h2>
          <p className="text-[#16181b]/60 text-xs mt-1">
            Cada amigo que assinar o VIP com seu link ganha 1 mês grátis — e você também, assim
            que o pagamento dele for confirmado.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#16181b]/15 bg-[#16181b]/5 px-3 py-2">
            <span className="text-xs text-[#16181b]/80 truncate flex-1">{referralLink}</span>
            <button
              type="button"
              onClick={handleCopyReferralLink}
              className="btn-primary rounded-full px-3 py-1.5 text-xs font-bold shrink-0"
            >
              {copied ? "Copiado ✅" : "Copiar"}
            </button>
          </div>
        </section>
      )}

      {status === "pendente" && (
        <div className="mt-6 rounded-2xl border border-[#16181b]/10 p-5 bg-white text-center">
          <p className="text-sm font-semibold text-[#16181b]">Pague o Pix pra ativar sua assinatura</p>
          {pix ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- base64 da API do Mercado Pago */}
              <img
                src={`data:image/png;base64,${pix.qrCodeImage}`}
                alt="QR code do Pix"
                width={200}
                height={200}
                className="mx-auto mt-4"
              />
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(pix.copiaECola)}
                className="btn-primary mt-3 rounded-full px-5 py-2.5 text-xs font-bold"
              >
                Copiar código Pix
              </button>
            </>
          ) : (
            <p className="text-xs text-[#16181b]/55 mt-2">Carregando o código Pix…</p>
          )}
        </div>
      )}

      {status === "atrasado" && (
        <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
          Seu último pagamento não foi identificado. Verifique o Pix da sua assinatura — assim que
          for confirmado, seus benefícios voltam automaticamente.
        </div>
      )}

      {status === "cancelado" && (
        <div className="mt-6 rounded-2xl border border-[#16181b]/10 bg-[#16181b]/5 p-5 text-sm text-[#16181b]/70">
          Sua assinatura VIP está cancelada. Fale com a gente pelo WhatsApp se quiser reativar.
        </div>
      )}

      {status === "ativo" && (
        <>
          <section className="mt-6 rounded-2xl border border-[#16181b]/10 p-5 bg-white">
            <h2 className="font-bold text-sm text-[#16181b]">Alerta de promoção relâmpago</h2>
            <p className="text-[#16181b]/60 text-xs mt-1">
              Ative pra receber o aviso 1 hora antes de todo mundo.
            </p>
            <button
              onClick={handleActivatePush}
              disabled={pushStatus === "loading" || pushStatus === "done"}
              className="btn-primary mt-3 rounded-full px-5 py-2.5 text-xs font-bold disabled:opacity-60"
            >
              {pushStatus === "done"
                ? "Alerta VIP ativado ✅"
                : pushStatus === "loading"
                  ? "Ativando…"
                  : "Ativar alerta VIP"}
            </button>
            {pushStatus === "error" && (
              <p className="text-xs text-red-600 mt-2">
                Não deu pra ativar — verifique se as notificações não estão bloqueadas nesse navegador.
              </p>
            )}
          </section>

          <section className="mt-5 rounded-2xl border border-[#16181b]/10 p-5 bg-white">
            <h2 className="font-bold text-sm text-[#16181b]">Busca personalizada</h2>
            <p className="text-[#16181b]/60 text-xs mt-1">
              Conta o que você está procurando que a gente garimpa a melhor opção pra você.
            </p>

            {searchStatus === "done" ? (
              <p className="text-sm font-semibold text-emerald-700 mt-4">
                Pedido enviado! Em breve mandamos a resposta pro seu WhatsApp. ✅
              </p>
            ) : (
              <form onSubmit={handleSearchSubmit} className="mt-3 flex flex-col gap-2.5">
                <textarea
                  required
                  placeholder="O que você está procurando? (ex.: TV 50 polegadas boa pra jogo)"
                  value={form.oQueProcura}
                  onChange={(e) => setForm({ ...form, oQueProcura: e.target.value })}
                  rows={3}
                  className="rounded-lg border border-[#16181b]/15 px-3 py-2 text-sm resize-none"
                />
                <input
                  placeholder="Faixa de preço (opcional)"
                  value={form.faixaPreco}
                  onChange={(e) => setForm({ ...form, faixaPreco: e.target.value })}
                  className="rounded-lg border border-[#16181b]/15 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Alguma observação? (opcional)"
                  value={form.observacoes}
                  onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                  className="rounded-lg border border-[#16181b]/15 px-3 py-2 text-sm"
                />
                {searchStatus === "error" && <p className="text-xs font-semibold text-red-600">{searchError}</p>}
                <button
                  type="submit"
                  disabled={searchStatus === "loading"}
                  className="btn-primary rounded-full py-2.5 text-xs font-bold disabled:opacity-60"
                >
                  {searchStatus === "loading" ? "Enviando…" : "Pedir busca"}
                </button>
              </form>
            )}
          </section>
        </>
      )}
      </main>
    </div>
  );
}
