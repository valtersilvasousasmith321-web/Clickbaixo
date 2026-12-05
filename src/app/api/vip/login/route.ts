import { NextRequest, NextResponse } from "next/server";
import { getClientIp, canAttemptLogin, registerFailedAttempt, clearAttempts } from "@/lib/login-rate-limit";
import { createVipSession, getVipAccount, verifyPassword } from "@/lib/vip";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await canAttemptLogin(ip))) {
    return NextResponse.json(
      { error: "Muitas tentativas erradas. Aguarde alguns minutos e tente de novo." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  const account = email ? await getVipAccount(email) : null;
  if (!account || !verifyPassword(password, account.passwordHash)) {
    await registerFailedAttempt(ip);
    return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
  }

  await clearAttempts(ip);
  const token = await createVipSession(account.email);

  const res = NextResponse.json({ ok: true, status: account.status });
  res.cookies.set("vip_session", token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 24 * 60 * 60,
  });
  return res;
}
