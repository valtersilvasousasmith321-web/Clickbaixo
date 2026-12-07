import { NextRequest, NextResponse } from "next/server";
import { addSubscriber, getSubscribers } from "@/lib/subscribers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`subscribers:${ip}`, 5, 10 * 60))) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde alguns minutos e tente de novo." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => ({}));

  const result = await addSubscriber({
    email: typeof body.email === "string" ? body.email : null,
    whatsapp: typeof body.whatsapp === "string" ? body.whatsapp : null,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const subscribers = await getSubscribers();
  return NextResponse.json(subscribers);
}
