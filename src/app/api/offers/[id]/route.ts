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

  // Só repassa campos conhecidos de Offer (igual já é feito em POST
  // /api/offers) — o formulário do admin manda também `tagsInput` (texto
  // bruto antes de virar array), que não é campo da oferta; sem esse
  // filtro ele ficava gravado pra sempre em toda oferta editada.
  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string") patch.title = body.title;
  if (typeof body.category === "string") patch.category = body.category;
  if (body.priceOld === null || typeof body.priceOld === "number") patch.priceOld = body.priceOld;
  if (typeof body.priceNew === "number") patch.priceNew = body.priceNew;
  if (typeof body.imageUrl === "string") patch.imageUrl = body.imageUrl;
  if (typeof body.affiliateUrl === "string") patch.affiliateUrl = body.affiliateUrl;
  if (Array.isArray(body.tags)) patch.tags = body.tags;
  if (typeof body.isOwnProduct === "boolean") patch.isOwnProduct = body.isOwnProduct;
  if (typeof body.netPrice === "number") patch.netPrice = body.netPrice;
  if (body.expiresAt === null || typeof body.expiresAt === "string") {
    patch.expiresAt = body.expiresAt === null ? undefined : body.expiresAt;
  }

  const updated = await updateOffer(id, patch);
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
