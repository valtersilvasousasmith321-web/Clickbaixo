import { NextRequest, NextResponse } from "next/server";
import { addSearchRequest, getVipAccount, getVipSessionEmail } from "@/lib/vip";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("vip_session")?.value;
  const email = await getVipSessionEmail(token);
  if (!email) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const account = await getVipAccount(email);
  if (!account || account.status !== "ativo") {
    return NextResponse.json(
      { error: "Esse benefício é exclusivo de assinantes VIP com pagamento em dia." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => null);
  const oQueProcura = typeof body?.oQueProcura === "string" ? body.oQueProcura.trim() : "";
  const faixaPreco = typeof body?.faixaPreco === "string" ? body.faixaPreco.trim() : "";
  const observacoes = typeof body?.observacoes === "string" ? body.observacoes.trim() : "";

  if (!oQueProcura) {
    return NextResponse.json({ error: "Conta pra gente o que você está procurando." }, { status: 400 });
  }

  const request = await addSearchRequest({
    email: account.email,
    name: account.name,
    oQueProcura,
    faixaPreco,
    observacoes,
  });

  return NextResponse.json({ ok: true, request });
}
