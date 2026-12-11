"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { subscribeToPush } from "@/lib/push-client";
import type { VipStatus } from "@/lib/vip";
import type { Offer } from "@/lib/offers";
import OfferCard from "@/components/OfferCard";
import {
  CrownIcon,
  CheckBadgeIcon,
  GiftIcon,
  BoltIcon,
  SearchIcon,
  LockIcon,
  SparkleIcon,
  BrandMarkIcon,
  ShieldCheckIcon,
} from "@/components/icons";

const STATUS_LABEL: Record<VipStatus, string> = {
  pendente: "Pagamento pendente",
  ativo: "Ativo",
  atrasado: "Pagamento atrasado",
  cancelado: "Cancelado",
};

const STATUS_CLASS: Record<VipStatus, string> = {
  pendente: "vip-status-pendente",
  ativo: "vip-status-ativo",
  atrasado: "vip-status-atrasado",
  cancelado: "vip-status-cancelado",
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
  offers,
}: {
  name: string;
  email: string;
  status: VipStatus;
  referralCode?: string;
  offers: Offer[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<VipStatus>(initialStatus);
  const [pix, setPix] = useState<Pix | null>(null);
  const [copied, setCopied] = useState(false);
  const [pixCopied, setPixCopied] = useState(false);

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
    <div className="vip-page-bg flex-1 flex flex-col">
      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </Link>
        </div>
      </nav>

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full pt-8">
        {/* ---- Hero: cartão escuro/dourado, mesma linguagem visual do
            banner do Prime, mas em outra cor — deixa claro que isso é uma
            área paga/premium, não mais uma tela branca igual o resto do
            site. ---- */}
        <div className="vip-hero relative rounded-3xl px-5 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center gap-5">
          <span className="vip-hero-blob w-40 h-40 -top-10 -left-10" style={{ background: "#ffb703" }} />
          <span className="vip-hero-blob w-48 h-48 -bottom-16 -right-10" style={{ background: "#ff9500" }} />

          <span className="vip-hero-ring shrink-0 inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#ffb703]/20 relative z-10">
            <CrownIcon className="w-7 h-7 text-[#ffd166]" />
          </span>

          <div className="flex-1 min-w-0 relative z-10">
            <span className="vip-badge-gold inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide rounded-full px-2.5 py-1 mb-2">
              <SparkleIcon className="w-3 h-3" />
              Clickbaixo VIP
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
              Olá, {name.split(" ")[0]}
            </h1>
            <p className="text-white/60 text-xs mt-0.5">{email}</p>
            <span className={`vip-status-pill ${STATUS_CLASS[status]} mt-3`}>
              <CheckBadgeIcon className="w-3.5 h-3.5" />
              {STATUS_LABEL[status]}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="relative z-10 text-xs font-semibold text-white/60 hover:text-white hover:underline shrink-0 self-start sm:self-center"
          >
            Sair
          </button>
        </div>

        {/* Pendente/atrasado/cancelado são avisos raros que pedem atenção —
            ficam de boa em largura cheia, centralizados. Os cartões de rotina
            (indique e ganhe, alerta relâmpago, busca) viram uma grade
            compacta lado a lado — antes cada um ocupava uma linha inteira
            empilhada, obrigando a rolar bastante até chegar na vitrine de
            ofertas logo abaixo. */}
        <div className="max-w-2xl mx-auto w-full mt-8">
          {status === "pendente" && (
            <div className="vip-panel p-5 text-center">
              <p className="text-sm font-semibold text-white">Pague o Pix pra ativar sua assinatura</p>
              {pix ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- base64 da API do Mercado Pago */}
                  <img
                    src={`data:image/png;base64,${pix.qrCodeImage}`}
                    alt="QR code do Pix"
                    width={200}
                    height={200}
                    className="mx-auto mt-4 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(pix.copiaECola);
                      setPixCopied(true);
                      setTimeout(() => setPixCopied(false), 2000);
                    }}
                    className="btn-vip-gold mt-3 rounded-full px-5 py-2.5 text-xs font-extrabold"
                  >
                    {pixCopied ? "Copiado ✓" : "Copiar código Pix"}
                  </button>
                </>
              ) : (
                <p className="text-xs text-white/55 mt-2">Carregando o código Pix…</p>
              )}
            </div>
          )}

          {status === "atrasado" && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-5 text-sm text-amber-200">
              Seu último pagamento não foi identificado. Verifique o Pix da sua assinatura — assim
              que for confirmado, seus benefícios voltam automaticamente.
            </div>
          )}

          {status === "cancelado" && (
            <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-white/70">
              <LockIcon className="w-4 h-4 mt-0.5 shrink-0" />
              <span>Sua assinatura VIP está cancelada. Fale com a gente pelo WhatsApp se quiser reativar.</span>
            </div>
          )}
        </div>

        <div className="w-full mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {referralLink && (
            <section className="vip-panel p-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="vip-icon-chip">
                  <GiftIcon className="w-4 h-4" />
                </span>
                <h2 className="font-bold text-sm text-white">Indique e ganhe</h2>
              </div>
              <p className="text-white/55 text-xs leading-relaxed">
                Cada amigo que assinar com seu link ganha 1 mês grátis — e você também.
              </p>
              <div className="mt-auto flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span className="text-xs text-white/70 truncate flex-1">{referralLink}</span>
                <button
                  type="button"
                  onClick={handleCopyReferralLink}
                  className="btn-vip-gold rounded-full px-3 py-1.5 text-xs font-extrabold shrink-0"
                >
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>
            </section>
          )}

          {status === "ativo" && (
            <>
              <section className="vip-panel p-4 flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="vip-icon-chip">
                    <BoltIcon className="w-4 h-4" />
                  </span>
                  <h2 className="font-bold text-sm text-white">Alerta relâmpago</h2>
                </div>
                <p className="text-white/55 text-xs leading-relaxed">
                  Receba o aviso 1 hora antes de todo mundo.
                </p>
                <button
                  onClick={handleActivatePush}
                  disabled={pushStatus === "loading" || pushStatus === "done"}
                  className="btn-vip-gold mt-auto rounded-full px-4 py-2 text-xs font-extrabold disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
                >
                  {pushStatus === "done" && <CheckBadgeIcon className="w-3.5 h-3.5" />}
                  {pushStatus === "done"
                    ? "Alerta ativado"
                    : pushStatus === "loading"
                      ? "Ativando…"
                      : "Ativar alerta"}
                </button>
                {pushStatus === "error" && (
                  <p className="text-[11px] text-red-400">
                    Não deu pra ativar — veja se as notificações não estão bloqueadas no navegador.
                  </p>
                )}
              </section>

              <section className="vip-panel p-4 flex flex-col gap-2.5 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2.5">
                  <span className="vip-icon-chip">
                    <SearchIcon className="w-4 h-4" />
                  </span>
                  <h2 className="font-bold text-sm text-white">Busca personalizada</h2>
                </div>
                <p className="text-white/55 text-xs leading-relaxed">
                  Conta o que procura que a gente garimpa a melhor opção.
                </p>

                {searchStatus === "done" ? (
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                    <CheckBadgeIcon className="w-4 h-4 shrink-0" />
                    Pedido enviado! Em breve respondemos no seu WhatsApp.
                  </p>
                ) : (
                  <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2">
                    <textarea
                      required
                      placeholder='O que você procura? (ex.: TV 50" boa pra jogo)'
                      value={form.oQueProcura}
                      onChange={(e) => setForm({ ...form, oQueProcura: e.target.value })}
                      rows={2}
                      className="rounded-lg border border-white/10 bg-black/20 text-white placeholder:text-white/35 px-3 py-2 text-sm resize-none"
                    />
                    <div className="flex gap-2">
                      <input
                        placeholder="Faixa de preço"
                        value={form.faixaPreco}
                        onChange={(e) => setForm({ ...form, faixaPreco: e.target.value })}
                        className="w-1/2 rounded-lg border border-white/10 bg-black/20 text-white placeholder:text-white/35 px-3 py-2 text-sm"
                      />
                      <input
                        placeholder="Observação"
                        value={form.observacoes}
                        onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                        className="w-1/2 rounded-lg border border-white/10 bg-black/20 text-white placeholder:text-white/35 px-3 py-2 text-sm"
                      />
                    </div>
                    {searchStatus === "error" && (
                      <p className="text-xs font-semibold text-red-400">{searchError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={searchStatus === "loading"}
                      className="btn-vip-gold rounded-full py-2 text-xs font-extrabold disabled:opacity-60"
                    >
                      {searchStatus === "loading" ? "Enviando…" : "Pedir busca"}
                    </button>
                  </form>
                )}
              </section>

              <section className="vip-panel p-4 flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="vip-icon-chip">
                    <ShieldCheckIcon className="w-4 h-4" />
                  </span>
                  <h2 className="font-bold text-sm text-white">Verificar anúncio</h2>
                </div>
                <p className="text-white/55 text-xs leading-relaxed">
                  Viu uma oferta suspeita em outro lugar? Cola o link aqui e a gente checa sinal de golpe na hora.
                </p>
                <Link
                  href="/vip/area/verificar-anuncio"
                  className="btn-vip-gold mt-auto rounded-full px-4 py-2 text-xs font-extrabold text-center"
                >
                  Verificar um link
                </Link>
              </section>
            </>
          )}
        </div>

        <section className="vip-showcase mt-10 p-5 sm:p-7">
          <span className="vip-showcase-blob w-56 h-56 -top-20 -right-16" style={{ background: "#ffb703" }} />
          <span className="vip-showcase-blob w-48 h-48 -bottom-20 -left-16" style={{ background: "#ff9500" }} />

          <div className="relative z-10 flex items-end justify-between mb-5">
            <div className="flex items-center gap-3">
              <span className="vip-icon-chip">
                <CrownIcon className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Promoções em destaque
                </h2>
                <p className="text-white/55 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
                  Seleção com os melhores descontos do momento, sem anúncio no meio — exclusivo
                  pra quem é VIP.
                </p>
              </div>
            </div>
          </div>
          {offers.length > 0 ? (
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {offers.map((offer, index) => (
                <OfferCard key={offer.id} offer={offer} priority={index < 4} />
              ))}
            </div>
          ) : (
            <p className="relative z-10 text-white/55 text-sm text-center py-8">
              Nenhuma promoção em destaque agora — volta aqui daqui a pouco, a vitrine muda sempre.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
