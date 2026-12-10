import { NextRequest, NextResponse } from "next/server";
import { trackInstall } from "@/lib/stats";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const platform = typeof body.platform === "string" ? body.platform : "desconhecido";
  await trackInstall(platform);
  return NextResponse.json({ ok: true });
}
