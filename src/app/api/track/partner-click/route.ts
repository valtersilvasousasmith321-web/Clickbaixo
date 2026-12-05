import { NextRequest, NextResponse } from "next/server";
import { getPartner, trackPartnerClick } from "@/lib/partners";
import { getOffers } from "@/lib/offers";

// Registra a abertura do link que um parceiro compartilhou
// (/oferta/[id]?p=codigo) — ver src/components/PartnerClickTracker.tsx.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const partnerId = typeof body?.partnerId === "string" ? body.partnerId : "";
  const offerId = typeof body?.offerId === "string" ? body.offerId : "";
  if (!partnerId || !offerId) {
    return NextResponse.json({ error: "dados incompletos" }, { status: 400 });
  }

  // Código inválido/inventado na URL — ignora silenciosamente, nunca
  // atrapalha a navegação de quem abriu o link.
  const partner = await getPartner(partnerId);
  if (!partner) return NextResponse.json({ ok: true });

  const offers = await getOffers();
  const offer = offers.find((o) => o.id === offerId);
  await trackPartnerClick(partnerId, offerId, offer?.title ?? "");

  return NextResponse.json({ ok: true });
}
