import { NextRequest, NextResponse } from "next/server";
import { createSeller, getSeller } from "@/lib/marketplace";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

// Consulta pública só do status (nunca dos dados pessoais) — usada pela
// página de cadastro de produto pra saber se o vendedor já foi aprovado.
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });

  const seller = await getSeller(id);
  if (!seller) return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });

  return NextResponse.json({ name: seller.name, status: seller.status });
}

// Cadastro público de vendedor pro marketplace — qualquer visitante pode
// enviar, mas o vendedor só consegue anunciar depois de aprovado no /admin
// (ver src/app/api/admin/marketplace/route.ts).
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`sellers:${ip}`, 5, 60 * 60))) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde um pouco e tente de novo." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const cpfCnpj = typeof body?.cpfCnpj === "string" ? body.cpfCnpj.replace(/\D/g, "") : "";
  const birthDate = typeof body?.birthDate === "string" ? body.birthDate.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const whatsapp = typeof body?.whatsapp === "string" ? body.whatsapp.replace(/\D/g, "") : "";
  const pixKey = typeof body?.pixKey === "string" ? body.pixKey.trim() : "";
  const city = typeof body?.city === "string" ? body.city.trim() : undefined;
  const instagram = typeof body?.instagram === "string" ? body.instagram.trim() : undefined;
  const facebook = typeof body?.facebook === "string" ? body.facebook.trim() : undefined;

  if (!name || !cpfCnpj || !birthDate || !email || !whatsapp || !pixKey) {
    return NextResponse.json(
      { error: "Nome, CPF/CNPJ, data de nascimento, e-mail, WhatsApp e chave Pix são obrigatórios." },
      { status: 400 }
    );
  }

  const seller = await createSeller({
    name,
    cpfCnpj,
    birthDate,
    email,
    whatsapp,
    pixKey,
    city,
    instagram,
    facebook,
  });

  return NextResponse.json({ ok: true, sellerId: seller.id });
}
