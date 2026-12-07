import { NextRequest, NextResponse } from "next/server";
import * as webpush from "web-push";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getAllPushSubscriptions, removePushSubscription } from "@/lib/push-subscriptions";
import { getTopCategory } from "@/lib/interests";
import type { Offer } from "@/lib/offers";

function configureWebPush(): boolean {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return false;

  webpush.setVapidDetails("mailto:contato@clickbaixo.com.br", publicKey, privateKey);
  return true;
}

// Painel admin usa essa rota pra disparar um aviso ("Oferta nova!",
// "Promoção relâmpago!") pra todo mundo que autorizou notificações no
// navegador. Remove sozinho quem já desinstalou/revogou (erro 404/410).
export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  if (!configureWebPush()) {
    return NextResponse.json(
      { error: "VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY não configuradas no servidor" },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : "Clickbaixo";
  const message =
    typeof body.body === "string" && body.body.trim() ? body.body.trim() : "Nova oferta disponível!";
  const url = typeof body.url === "string" && body.url.trim() ? body.url.trim() : "/";
  const category = typeof body.category === "string" && body.category ? (body.category as Offer["category"]) : null;
  // "vip" manda só pros assinantes VIP (pra dar a 1h de vantagem antes da
  // promoção relâmpago sair pra geral); "geral" manda pra todo mundo que
  // NÃO é VIP (segundo disparo, depois da espera); "all" (padrão) ignora
  // essa distinção e manda pra todo mundo de uma vez.
  const audience = typeof body.audience === "string" ? body.audience : "all";

  const allSubscriptions = await getAllPushSubscriptions();

  // Se veio uma categoria, manda só pra quem o histórico de cliques (ver
  // /lib/interests.ts) mostra que essa é a categoria favorita do aparelho.
  // Quem ainda não tem histórico suficiente (perfil novo) não entra no
  // filtro — assim a gente não deixa de notificar gente nova por falta de
  // dado ainda.
  const byAudience = allSubscriptions.filter((sub) => {
    if (audience === "vip") return Boolean(sub.vipEmail);
    if (audience === "geral") return !sub.vipEmail;
    return true;
  });

  const subscriptions = category
    ? (
        await Promise.all(
          byAudience.map(async (sub) => {
            if (!sub.deviceId) return null;
            const top = await getTopCategory(sub.deviceId);
            return top === category ? sub : null;
          })
        )
      ).filter((s): s is NonNullable<typeof s> => s !== null)
    : byAudience;

  const payload = JSON.stringify({ title, body: message, url });

  let sent = 0;
  let removed = 0;

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys },
          payload
        );
        sent += 1;
      } catch (err: unknown) {
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await removePushSubscription(sub.endpoint);
          removed += 1;
        }
      }
    })
  );

  return NextResponse.json({
    ok: true,
    total: subscriptions.length,
    totalAll: allSubscriptions.length,
    sent,
    removed,
  });
}
