import { NextRequest, NextResponse } from "next/server";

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

  const body = await req.json().catch(() => null);
  const password = body?.password;

  if (typeof password !== "string" || password !== expected) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
