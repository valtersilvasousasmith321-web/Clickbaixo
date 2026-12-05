import { NextRequest, NextResponse } from "next/server";
import { createSeller } from "@/lib/marketplace";

// Cadastro público de vendedor pro marketplace — qualquer visitante pode
// enviar, mas o vendedor só consegue anunciar depois de aprovado no /admin
// (ver src/app/api/admin/marketplace/route.ts).
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const cpfCnpj = typeof body?.cpfCnpj === "string" ? body.cpfCnpj.replace(/\D/g, "") : "";
  const birthDate = typeof body?.birthDate === "string" ? body.birthDate.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const whatsapp = typeof body?.whatsapp === "string" ? body.whatsapp.replace(/\D/g, "") : "";
  const city = typeof body?.city === "string" ? body.city.trim() : undefined;
  const instagram = typeof body?.instagram === "string" ? body.instagram.trim() : undefined;
  const facebook = typeof body?.facebook === "string" ? body.facebook.trim() : undefined;

  if (!name || !cpfCnpj || !birthDate || !email || !whatsapp) {
    return NextResponse.json(
      { error: "Nome, CPF/CNPJ, data de nascimento, e-mail e WhatsApp são obrigatórios." },
      { status: 400 }
    );
  }

  const seller = await createSeller({
    name,
    cpfCnpj,
    birthDate,
    email,
    whatsapp,
    city,
    instagram,
    facebook,
  });

  return NextResponse.json({ ok: true, sellerId: seller.id });
}
