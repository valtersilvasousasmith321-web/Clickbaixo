import { NextRequest, NextResponse } from "next/server";
import { addOffer, getOffers } from "@/lib/offers";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function GET() {
  const offers = await getOffers();
  return NextResponse.json(offers);
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.title || !body.priceNew || !body.affiliateUrl) {
    return NextResponse.json(
      { error: "title, priceNew e affiliateUrl são obrigatórios" },
      { status: 400 }
    );
  }

  // priceNew/priceOld errados (ex.: string em vez de número) não quebram só
  // o cadastro — quebram a exibição do preço da oferta pro site inteiro, pra
  // todo visitante. Por isso valida aqui, mesmo sendo rota admin-only.
  const priceNew = Number(body.priceNew);
  if (!Number.isFinite(priceNew) || priceNew < 0) {
    return NextResponse.json({ error: "priceNew precisa ser um número válido" }, { status: 400 });
  }
  let priceOld: number | null = null;
  if (body.priceOld !== null && body.priceOld !== undefined && body.priceOld !== "") {
    priceOld = Number(body.priceOld);
    if (!Number.isFinite(priceOld) || priceOld < 0) {
      return NextResponse.json({ error: "priceOld precisa ser um número válido" }, { status: 400 });
    }
  }

  let expiresAt: string | undefined;
  if (body.expiresAt !== null && body.expiresAt !== undefined && body.expiresAt !== "") {
    const parsed = new Date(body.expiresAt);
    if (Number.isNaN(parsed.getTime())) {
      return NextResponse.json({ error: "expiresAt precisa ser uma data válida" }, { status: 400 });
    }
    expiresAt = parsed.toISOString();
  }

  const offer = await addOffer({
    title: body.title,
    category: body.category ?? "outro",
    priceOld,
    priceNew,
    imageUrl: body.imageUrl ?? "",
    affiliateUrl: body.affiliateUrl,
    tags: Array.isArray(body.tags) && body.tags.length > 0 ? body.tags : undefined,
    isOwnProduct: Boolean(body.isOwnProduct) || undefined,
    netPrice: typeof body.netPrice === "number" ? body.netPrice : undefined,
    expiresAt,
  });

  return NextResponse.json(offer, { status: 201 });
}
