import { NextRequest, NextResponse } from "next/server";
import { removePushSubscription, savePushSubscription } from "@/lib/push-subscriptions";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (
    !body ||
    typeof body.endpoint !== "string" ||
    !body.keys ||
    typeof body.keys.p256dh !== "string" ||
    typeof body.keys.auth !== "string"
  ) {
    return NextResponse.json({ error: "Assinatura inválida" }, { status: 400 });
  }

  const ok = await savePushSubscription({
    endpoint: body.endpoint,
    keys: { p256dh: body.keys.p256dh, auth: body.keys.auth },
    deviceId: typeof body.deviceId === "string" ? body.deviceId : undefined,
  });

  if (!ok) {
    return NextResponse.json({ error: "Notificações não configuradas no servidor" }, { status: 503 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.endpoint !== "string") {
    return NextResponse.json({ error: "Endpoint inválido" }, { status: 400 });
  }
  await removePushSubscription(body.endpoint);
  return NextResponse.json({ ok: true });
}
