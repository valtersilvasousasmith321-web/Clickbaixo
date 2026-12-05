"use client";

import { useState, type FormEvent } from "react";
import { WhatsAppIcon } from "@/components/icons";

type Status = "idle" | "loading" | "done" | "error";

export default function SubscribeSection() {
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() && !whatsapp.trim()) {
      setStatus("error");
      setErrorMsg("Preencha pelo menos um dos dois campos.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim() || null,
          whatsapp: whatsapp.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error ?? "Não deu pra cadastrar agora. Tenta de novo.");
        return;
      }
      setStatus("done");
      setEmail("");
      setWhatsapp("");
    } catch {
      setStatus("error");
      setErrorMsg("Não deu pra cadastrar agora. Tenta de novo.");
    }
  }

  return (
    <section
      aria-labelledby="avise-me-titulo"
      className="px-4 sm:px-8 pb-16 max-w-3xl mx-auto w-full"
    >
      <div className="rounded-2xl border border-[#16181b]/10 bg-gradient-to-br from-[color-mix(in_srgb,var(--theme-primary)_8%,white)] to-white px-5 py-7 sm:px-9 sm:py-9 text-center shadow-sm">
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[color-mix(in_srgb,var(--theme-primary)_14%,white)] mb-3">
          <WhatsAppIcon className="w-5 h-5 text-[#25D366]" />
        </span>
        <h2
          id="avise-me-titulo"
          className="text-lg sm:text-2xl font-extrabold text-[#16181b] tracking-tight"
        >
          Quer saber das ofertas antes de todo mundo?
        </h2>
        <p className="text-[#16181b]/65 text-xs sm:text-sm mt-2 max-w-md mx-auto leading-relaxed">
          Deixa seu e-mail ou WhatsApp e a gente avisa quando sair uma promoção relâmpago.
          Sem spam — só oferta boa.
        </p>

        {status === "done" ? (
          <p className="mt-5 text-sm font-semibold text-emerald-700">
            Prontinho! Você vai ser avisado das próximas ofertas. ✅
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-5 flex flex-col sm:flex-row gap-2.5 max-w-lg mx-auto"
          >
            <input
              type="email"
              inputMode="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-xl border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm text-[#16181b] placeholder:text-[#16181b]/40 outline-none focus:border-[var(--theme-primary)] transition-colors"
            />
            <input
              type="tel"
              inputMode="tel"
              placeholder="ou seu WhatsApp (DDD + número)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="flex-1 rounded-xl border border-[#16181b]/15 bg-white px-4 py-2.5 text-sm text-[#16181b] placeholder:text-[#16181b]/40 outline-none focus:border-[var(--theme-primary)] transition-colors"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="rounded-xl bg-[var(--theme-primary)] hover:brightness-110 disabled:opacity-60 transition-all text-white font-semibold text-sm px-5 py-2.5 whitespace-nowrap"
            >
              {status === "loading" ? "Enviando..." : "Quero receber"}
            </button>
          </form>
        )}

        {status === "error" && (
          <p className="mt-3 text-xs font-medium text-red-600">{errorMsg}</p>
        )}
      </div>
    </section>
  );
}
