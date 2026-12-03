import { NextRequest, NextResponse } from "next/server";
import { trackClick } from "@/lib/stats";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (!body.offerId) {
    return NextResponse.json({ error: "offerId é obrigatório" }, { status: 400 });
  }
  await trackClick(body.offerId, body.offerTitle ?? "");
  return NextResponse.json({ ok: true });
}
