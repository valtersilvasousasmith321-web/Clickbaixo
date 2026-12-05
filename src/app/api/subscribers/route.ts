import { NextRequest, NextResponse } from "next/server";
import { addSubscriber, getSubscribers } from "@/lib/subscribers";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  const result = await addSubscriber({
    email: typeof body.email === "string" ? body.email : null,
    whatsapp: typeof body.whatsapp === "string" ? body.whatsapp : null,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const subscribers = await getSubscribers();
  return NextResponse.json(subscribers);
}
