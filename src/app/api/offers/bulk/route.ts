import { NextRequest, NextResponse } from "next/server";
import { addOffersBulk } from "@/lib/offers";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json();

  if (!Array.isArray(body)) {
    return NextResponse.json(
      { error: "Esperado um array de ofertas" },
      { status: 400 }
    );
  }

  const invalid = body.findIndex(
    (o) => !o.title || !o.priceNew || !o.affiliateUrl
  );
  if (invalid !== -1) {
    return NextResponse.json(
      { error: `Item ${invalid + 1} sem title, priceNew ou affiliateUrl` },
      { status: 400 }
    );
  }

  const normalized = body.map((o) => ({
    title: o.title,
    category: o.category ?? "outro",
    priceOld: o.priceOld ?? null,
    priceNew: o.priceNew,
    imageUrl: o.imageUrl ?? "",
    affiliateUrl: o.affiliateUrl,
  }));

  const created = await addOffersBulk(normalized);
  return NextResponse.json(created, { status: 201 });
}
