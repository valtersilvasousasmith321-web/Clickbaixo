import { NextRequest, NextResponse } from "next/server";
import { trackView, labelReferrer } from "@/lib/stats";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const label = labelReferrer(body.referrer, body.source);
  await trackView(label);
  return NextResponse.json({ ok: true });
}
