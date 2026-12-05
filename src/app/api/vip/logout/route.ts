import { NextRequest, NextResponse } from "next/server";
import { destroyVipSession } from "@/lib/vip";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("vip_session")?.value;
  if (token) await destroyVipSession(token);

  const res = NextResponse.json({ ok: true });
  res.cookies.delete("vip_session");
  return res;
}
