import { NextRequest, NextResponse } from "next/server";
import { addAdCheck, getVipAccount, getVipSessionEmail } from "@/lib/vip";
import { checkAdLink } from "@/lib/ad-fraud-check";
import { checkRateLimit } from "@/lib/login-rate-limit";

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

  // Cada checagem faz pelo menos 1 requisição de rede pro link informado
  // (checkAdLink) — limita por conta pra não virar porta de abuso
  // (alguém usando a ferramenta como proxy pra bater em qualquer site).
  if (!(await checkRateLimit(`vip-adcheck:${email}`, 15, 60 * 60))) {
    return NextResponse.json(
      { error: "Muitas verificações em pouco tempo. Aguarde um pouco e tente de novo." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  const precoInformado = typeof body?.precoInformado === "string" ? body.precoInformado.trim() : "";
  const observacoes = typeof body?.observacoes === "string" ? body.observacoes.trim() : "";

  if (!url) {
    return NextResponse.json({ error: "Cola o link do anúncio que você quer verificar." }, { status: 400 });
  }

  const result = await checkAdLink(url, precoInformado || undefined);

  const check = await addAdCheck({
    email: account.email,
    url,
    precoInformado: precoInformado || undefined,
    observacoes: observacoes || undefined,
    verdict: result.verdict,
    signals: result.signals,
    checkedDomain: result.checkedDomain,
    finalUrl: result.finalUrl,
    fetchOk: result.fetchOk,
  });

  return NextResponse.json({ ok: true, check });
}
