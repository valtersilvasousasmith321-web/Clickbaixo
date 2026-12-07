import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getAllSellers, setSellerStatus } from "@/lib/marketplace";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const sellers = await getAllSellers();
  return NextResponse.json({ sellers });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "";
  const id = typeof body?.id === "string" ? body.id : "";

  if (!id) {
    return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
  }

  if (action === "approve") {
    const seller = await setSellerStatus(id, "approved");
    if (!seller) return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, seller });
  }

  if (action === "reject") {
    const reason = typeof body?.reason === "string" ? body.reason.trim() : undefined;
    const seller = await setSellerStatus(id, "rejected", reason);
    if (!seller) return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, seller });
  }

  if (action === "reset-pending") {
    const seller = await setSellerStatus(id, "pending");
    if (!seller) return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, seller });
  }

  return NextResponse.json({ error: "Ação desconhecida." }, { status: 400 });
}
