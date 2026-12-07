import { NextRequest, NextResponse } from "next/server";
import { deleteOffer, updateOffer } from "@/lib/offers";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const updated = await updateOffer(id, body);
  if (!updated) {
    return NextResponse.json({ error: "Oferta não encontrada" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const ok = await deleteOffer(id);
  if (!ok) {
    return NextResponse.json({ error: "Oferta não encontrada" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
