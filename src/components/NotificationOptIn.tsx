"use client";

import { useEffect, useState } from "react";
import { getDeviceId } from "@/lib/device-id";

// Converte a chave pública VAPID (base64url) pro formato que a Push API do
// navegador espera (Uint8Array).
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

type Status = "idle" | "unsupported" | "denied" | "subscribed" | "loading";

export default function NotificationOptIn() {
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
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
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!publicKey) {
      setStatus("unsupported");
      return;
    }

    setStatus("loading");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "idle");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey).buffer as ArrayBuffer,
      });

      const json = subscription.toJSON();
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys, deviceId: getDeviceId() }),
      });

      setStatus("subscribed");
    } catch {
      setStatus("idle");
    }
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
