import { NextRequest, NextResponse } from "next/server";
import { addOffer, getOffers } from "@/lib/offers";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function GET() {
  const offers = await getOffers();
  return NextResponse.json(offers);
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json();

  if (!body.title || !body.priceNew || !body.affiliateUrl) {
    return NextResponse.json(
      { error: "title, priceNew e affiliateUrl são obrigatórios" },
      { status: 400 }
    );
  }

  const offer = await addOffer({
    title: body.title,
    category: body.category ?? "outro",
    priceOld: body.priceOld ?? null,
    priceNew: body.priceNew,
    imageUrl: body.imageUrl ?? "",
    affiliateUrl: body.affiliateUrl,
    tags: Array.isArray(body.tags) && body.tags.length > 0 ? body.tags : undefined,
    isOwnProduct: Boolean(body.isOwnProduct) || undefined,
    netPrice: typeof body.netPrice === "number" ? body.netPrice : undefined,
  });

  return NextResponse.json(offer, { status: 201 });
}
