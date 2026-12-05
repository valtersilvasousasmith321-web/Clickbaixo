"use client";

import { useEffect, useState } from "react";
import { isPushSupported, subscribeToPush } from "@/lib/push-client";

type Status = "idle" | "unsupported" | "denied" | "subscribed" | "loading";

export default function NotificationOptIn() {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (!isPushSupported()) {
      setStatus("unsupported");
      return;
    }
    if (Notification.permission === "denied") setStatus("denied");
    if (Notification.permission === "granted") {
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => {
          if (sub) setStatus("subscribed");
        })
        .catch(() => {});
    }
  }, []);

  async function handleSubscribe() {
    setStatus("loading");
    const result = await subscribeToPush();
    if (result === "subscribed") setStatus("subscribed");
    else if (result === "denied") setStatus("denied");
    else if (result === "unsupported") setStatus("unsupported");
    else setStatus("idle");
  }

  if (status === "unsupported" || status === "subscribed") return null;

  return (
    <button
      onClick={handleSubscribe}
      disabled={status === "loading" || status === "denied"}
      className="fixed bottom-20 left-5 z-40 flex items-center gap-2 rounded-full bg-[var(--theme-primary)] text-white text-xs font-semibold px-4 py-2.5 shadow-lg hover:brightness-110 disabled:opacity-60 transition-all sm:bottom-24 sm:left-6"
      title={status === "denied" ? "Você bloqueou notificações nesse navegador" : "Ativar avisos de promoção relâmpago"}
    >
      🔔 {status === "denied" ? "Notificações bloqueadas" : "Avisar de promoções"}
    </button>
  );
}
