"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { VipStatus, AdCheckVerdict } from "@/lib/vip";
import { ShieldCheckIcon, AlertTriangleIcon, BrandMarkIcon, CheckBadgeIcon } from "@/components/icons";

interface CheckResultView {
  verdict: AdCheckVerdict;
  signals: string[];
  checkedDomain: string | null;
  finalUrl: string | null;
  fetchOk: boolean;
}

const VERDICT_LABEL: Record<AdCheckVerdict, string> = {
  confiavel: "Nenhum sinal de golpe encontrado",
  atencao: "Alguns pontos de atenção",
  alto_risco: "Sinais fortes de golpe",
};

const VERDICT_CLASS: Record<AdCheckVerdict, string> = {
  confiavel: "text-emerald-400",
  atencao: "text-amber-400",
  alto_risco: "text-red-400",
};

export default function VerificarAnuncioClient({ status }: { status: VipStatus }) {
  const [url, setUrl] = useState("");
  const [precoInformado, setPrecoInformado] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckResultView | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/vip/verificar-anuncio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, precoInformado, observacoes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Não deu pra verificar agora. Tenta de novo.");
        return;
      }
      setResult(data.check);
    } catch {
      setError("Não deu pra verificar agora. Tenta de novo.");
    } finally {
      setLoading(false);
    }
  }

  if (status !== "ativo") {
    return (
      <div className="vip-page-bg flex-1 flex flex-col">
        <Nav />
        <main className="flex-1 flex flex-col items-center px-4 py-14 text-center gap-3">
          <p className="text-white font-semibold">Esse benefício é exclusivo de assinantes VIP com pagamento em dia.</p>
          <Link href="/vip/area" className="text-sm font-semibold text-[var(--theme-primary)] hover:underline">
            Voltar pra minha área VIP
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="vip-page-bg flex-1 flex flex-col">
      <Nav />
      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-2xl mx-auto w-full pt-8">
        <Link href="/vip/area" className="text-xs font-semibold text-white/50 hover:text-white">
          ← Minha área VIP
        </Link>

        <div className="flex items-center gap-2.5 mt-4">
          <span className="vip-icon-chip">
            <ShieldCheckIcon className="w-5 h-5" />
          </span>
          <h1 className="text-xl font-extrabold text-white">Verificar anúncio</h1>
        </div>
        <p className="text-white/55 text-sm mt-2 leading-relaxed">
          Viu uma oferta em algum lugar (WhatsApp, Instagram, site desconhecido) e ficou com pé atrás? Cola o
          link aqui que a gente roda uma checagem automática na hora: se o domínio imita alguma loja
          conhecida, se o preço bate com o que está na página agora, e se o link realmente abre.
        </p>
        <p className="text-white/40 text-xs mt-2 leading-relaxed">
          Importante: essa checagem é automática e best-effort, não é garantia nenhuma. Nunca pague fora do
          site/app oficial da loja, e desconfie sempre de preço bom demais.
        </p>

        <form onSubmit={handleSubmit} className="vip-panel p-4 flex flex-col gap-2.5 mt-5">
          <input
            required
            type="url"
            placeholder="Cola aqui o link do anúncio (https://...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="rounded-lg border border-white/10 bg-black/20 text-white placeholder:text-white/35 px-3 py-2.5 text-sm"
          />
          <div className="flex gap-2">
            <input
              placeholder="Preço que você viu anunciado (opcional)"
              value={precoInformado}
              onChange={(e) => setPrecoInformado(e.target.value)}
              className="w-1/2 rounded-lg border border-white/10 bg-black/20 text-white placeholder:text-white/35 px-3 py-2 text-sm"
            />
            <input
              placeholder="Observação (opcional)"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              className="w-1/2 rounded-lg border border-white/10 bg-black/20 text-white placeholder:text-white/35 px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-xs font-semibold text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="btn-vip-gold rounded-full py-2.5 text-sm font-extrabold disabled:opacity-60"
          >
            {loading ? "Verificando…" : "Verificar link"}
          </button>
        </form>

        {result && (
          <div className="vip-panel p-4 mt-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              {result.verdict === "confiavel" ? (
                <CheckBadgeIcon className={`w-5 h-5 shrink-0 ${VERDICT_CLASS[result.verdict]}`} />
              ) : (
                <AlertTriangleIcon className={`w-5 h-5 shrink-0 ${VERDICT_CLASS[result.verdict]}`} />
              )}
              <h2 className={`font-extrabold text-sm ${VERDICT_CLASS[result.verdict]}`}>
                {VERDICT_LABEL[result.verdict]}
              </h2>
            </div>
            {result.checkedDomain && (
              <p className="text-white/50 text-xs">Domínio verificado: {result.checkedDomain}</p>
            )}
            <ul className="flex flex-col gap-1.5 mt-1">
              {result.signals.map((s, i) => (
                <li key={i} className="text-white/75 text-xs leading-relaxed flex gap-1.5">
                  <span className="shrink-0">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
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
