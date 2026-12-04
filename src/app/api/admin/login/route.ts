import { NextRequest, NextResponse } from "next/server";
import { canAttemptLogin, clearAttempts, getClientIp, registerFailedAttempt } from "@/lib/login-rate-limit";

export async function POST(req: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return NextResponse.json(
      {
        error:
          "ADMIN_PASSWORD não configurada no servidor. Adicione essa variável de ambiente na Vercel (sem o prefixo NEXT_PUBLIC_) e refaça o deploy.",
      },
      { status: 500 }
    );
  }

  const ip = getClientIp(req);
  if (!(await canAttemptLogin(ip))) {
    return NextResponse.json(
      { error: "Muitas tentativas erradas. Aguarde alguns minutos e tente de novo." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const password = body?.password;

  if (typeof password !== "string" || password !== expected) {
    await registerFailedAttempt(ip);
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  await clearAttempts(ip);
  return NextResponse.json({ ok: true });
}
