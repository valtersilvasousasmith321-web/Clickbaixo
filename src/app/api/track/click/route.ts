import { NextRequest, NextResponse } from "next/server";
import { trackClick, labelStore } from "@/lib/stats";
import { recordInterest } from "@/lib/interests";
import { getOffers } from "@/lib/offers";
import type { Offer } from "@/lib/offers";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (!body.offerId) {
    return NextResponse.json({ error: "offerId é obrigatório" }, { status: 400 });
  }

  // Descobre pra qual loja foi o clique (Amazon, Mercado Livre, AliExpress,
  // Magalu, Shopee, marketplace próprio...) pelo link de afiliado da
  // própria oferta, pra alimentar o "Cliques por loja" do painel — sem
  // precisar confiar em nada que o navegador mande, já que o cliente podia
  // mentir isso.
  const offers = await getOffers();
  const offer = offers.find((o) => o.id === body.offerId);
  const store = offer ? labelStore(offer) : undefined;

  await trackClick(body.offerId, body.offerTitle ?? "", store);

  // Perfil de interesse por categoria, ligado ao ID anônimo do aparelho —
  // usado depois pra segmentar notificações push (ver /lib/interests.ts).
  if (typeof body.deviceId === "string" && body.deviceId && typeof body.category === "string") {
    await recordInterest(body.deviceId, body.category as Offer["category"]);
  }

  return NextResponse.json({ ok: true });
}
