import { NextRequest, NextResponse } from "next/server";
import { removePushSubscription, savePushSubscription } from "@/lib/push-subscriptions";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`push-sub:${ip}`, 20, 60 * 60))) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde um pouco." }, { status: 429 });
  }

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

  // O cliente pode pedir pra marcar essa assinatura como VIP, mas quem
  // decide de verdade é o servidor: confere a sessão e o status da conta,
  // nunca confia num campo "vip: true" mandado pelo navegador.
  let vipEmail: string | undefined;
  if (body.vip === true) {
    const token = req.cookies.get("vip_session")?.value;
    const email = await getVipSessionEmail(token);
    const account = email ? await getVipAccount(email) : null;
    if (account && account.status === "ativo") {
      vipEmail = account.email;
    }
  }

  const ok = await savePushSubscription({
    endpoint: body.endpoint,
    keys: { p256dh: body.keys.p256dh, auth: body.keys.auth },
    deviceId: typeof body.deviceId === "string" ? body.deviceId : undefined,
    vipEmail,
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
