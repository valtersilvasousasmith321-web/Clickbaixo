"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CloseIcon, SmartphoneIcon } from "@/components/icons";
import { isStaffMode } from "@/lib/staff-mode";

// Banner que convida o visitante a instalar o PWA do site (não o do /admin,
// que tem seu próprio jeito de instalar — ver src/app/admin). Mostra pra
// gente, no painel admin, quantas pessoas realmente instalaram.
//
// Funciona de dois jeitos, dependendo do navegador:
// - Android/Chrome (e a maioria dos Chromium): o navegador dispara o evento
//   "beforeinstallprompt" quando entende que o site é instalável. A gente
//   guarda esse evento e mostra nosso próprio botão "Instalar" em vez do
//   mini-banner padrão do Chrome — fica mais chamativo e com a nossa cara.
//   Quando a instalação é concluída de verdade, o navegador dispara
//   "appinstalled" — é só aí que contamos a instalação (não quando só
//   aparece o botão).
// - iPhone/Safari: não existe esse evento (o iOS nunca avisa quando alguém
//   instala), então mostramos só as instruções manuais ("Compartilhar" →
//   "Adicionar à Tela de Início") sem um contador confiável — o próprio
//   iOS não dá esse dado pra nenhum site.
const DISMISS_KEY = "cb-install-banner-dismissed-until";
const DISMISS_DAYS = 21;

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // @ts-expect-error -- "standalone" só existe no Safari/iOS
    window.navigator.standalone === true
  );
}

function isIos(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export default function InstallPromptBanner() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<
    (Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }) | null
  >(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true); // começa escondido até checar o localStorage

  useEffect(() => {
    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) ?? "0");
      setDismissed(Date.now() < until);
    } catch {
      setDismissed(false);
    }

    if (isStandalone()) return; // já instalado, não tem porque mostrar

    if (isIos()) {
      setShowIosHint(true);
      return;
    }

    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(
        e as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
      );
    }
    function onAppInstalled() {
      setDeferredPrompt(null);
      if (isStaffMode()) return; // modo equipe — ver src/lib/staff-mode.ts
      fetch("/api/track/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform: "android" }),
      }).catch(() => {});
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(
        DISMISS_KEY,
        String(Date.now() + DISMISS_DAYS * 24 * 60 * 60 * 1000)
      );
    } catch {}
    setDismissed(true);
  }

  async function handleInstallClick() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    // O "appinstalled" cuida de contar se a pessoa realmente confirmou;
    // aqui só escondemos o botão porque o prompt nativo já foi usado.
    setDeferredPrompt(null);
  }

  const visible = !dismissed && !pathname?.startsWith("/admin") && (!!deferredPrompt || showIosHint);

  // Esse banner fica "fixed" grudado na base da tela, o que por padrão
  // sobrepõe (tapa visualmente) qualquer coisa que esteja ali embaixo no
  // conteúdo normal da página — incluindo o anúncio da Adsterra que fica
  // perto do rodapé. Pra nunca cobrir nada (anúncio, rodapé, botão), a
  // gente empurra o conteúdo da página pra cima reservando um espaço do
  // tamanho exato do banner (medido de verdade, não um valor fixo chutado,
  // já que o texto pode quebrar linha diferente em telas menores).
  useEffect(() => {
    if (!visible) {
      document.body.style.paddingBottom = "";
      return;
    }
    const el = barRef.current;
    if (!el) return;
    const apply = () => {
      document.body.style.paddingBottom = `${el.offsetHeight}px`;
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={barRef}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[var(--dark-surface)] px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.25)] sm:px-6"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
          <SmartphoneIcon className="h-5 w-5 text-white" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">Instale o app do Clickbaixo</p>
          {showIosHint ? (
            <p className="text-xs text-white/60">
              Toque em <strong>Compartilhar</strong> e depois em{" "}
              <strong>Adicionar à Tela de Início</strong>
            </p>
          ) : (
            <p className="text-xs text-white/60">Acesso mais rápido, direto da tela inicial</p>
          )}
        </div>

        {!showIosHint && (
          <button
            onClick={handleInstallClick}
            className="shrink-0 rounded-full bg-[var(--theme-primary)] px-4 py-2 text-xs font-bold text-white hover:brightness-110 transition-all"
          >
            Instalar
          </button>
        )}

        <button
          onClick={dismiss}
          aria-label="Fechar"
          className="shrink-0 rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
