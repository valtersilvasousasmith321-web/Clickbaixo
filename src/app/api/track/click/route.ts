import { NextRequest, NextResponse } from "next/server";
import { trackClick } from "@/lib/stats";
import { recordInterest } from "@/lib/interests";
import type { Offer } from "@/lib/offers";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (!body.offerId) {
    return NextResponse.json({ error: "offerId é obrigatório" }, { status: 400 });
  }
  await trackClick(body.offerId, body.offerTitle ?? "");

  // Perfil de interesse por categoria, ligado ao ID anônimo do aparelho —
  // usado depois pra segmentar notificações push (ver /lib/interests.ts).
  if (typeof body.deviceId === "string" && body.deviceId && typeof body.category === "string") {
    await recordInterest(body.deviceId, body.category as Offer["category"]);
  }

  return NextResponse.json({ ok: true });
}
