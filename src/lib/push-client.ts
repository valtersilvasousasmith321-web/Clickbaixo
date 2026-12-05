import { getDeviceId } from "@/lib/device-id";

// Lógica de inscrição em notificação push compartilhada entre o botão
// flutuante geral (NotificationOptIn) e o botão específico da área VIP
// (que pede o alerta de promoção relâmpago 1h antes da geral).

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

export type PushSubscribeResult = "subscribed" | "denied" | "unsupported" | "error";

export function isPushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
}

export async function subscribeToPush(options?: { vip?: boolean }): Promise<PushSubscribeResult> {
  if (!isPushSupported()) return "unsupported";

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!publicKey) return "unsupported";

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return permission === "denied" ? "denied" : "error";
    }

    const registration = await navigator.serviceWorker.register("/sw.js");
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey).buffer as ArrayBuffer,
    });

    const json = subscription.toJSON();
    const res = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        endpoint: json.endpoint,
        keys: json.keys,
        deviceId: getDeviceId(),
        vip: options?.vip ?? false,
      }),
    });
    if (!res.ok) return "error";

    return "subscribed";
  } catch {
    return "error";
  }
}
