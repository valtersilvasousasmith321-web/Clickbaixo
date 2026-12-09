import { NextRequest, NextResponse } from "next/server";
import { createProduct, getSeller } from "@/lib/marketplace";
import { CATEGORY_ORDER } from "@/lib/categories";
import type { Offer } from "@/lib/offers";
import { checkRateLimit, getClientIp } from "@/lib/login-rate-limit";

function isCategoryKey(value: string): value is Offer["category"] {
  return (CATEGORY_ORDER as string[]).includes(value);
}

// Cadastro de produto feito pelo próprio vendedor já aprovado. O produto
// nasce "pending" e só aparece em /marketplace depois que o admin aprovar
// (ver src/app/api/admin/marketplace/products/route.ts).
export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`products:${ip}`, 20, 60 * 60))) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde um pouco e tente de novo." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);

  const sellerId = typeof body?.sellerId === "string" ? body.sellerId.trim() : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const price = Number(body?.price);
  const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";
  const category = typeof body?.category === "string" ? body.category : "";

  if (
    !sellerId ||
    !title ||
    !description ||
    !imageUrl ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !isCategoryKey(category)
  ) {
    return NextResponse.json({ error: "Preencha todos os campos corretamente." }, { status: 400 });
  }

  const seller = await getSeller(sellerId);
  if (!seller) {
    return NextResponse.json({ error: "Vendedor não encontrado." }, { status: 404 });
  }
  if (seller.status !== "approved") {
    return NextResponse.json(
      { error: "Seu cadastro ainda não foi aprovado — não dá pra anunciar produtos ainda." },
      { status: 403 }
    );
  }

  const product = await createProduct({ sellerId, title, description, price, imageUrl, category });
  return NextResponse.json({ ok: true, productId: product.id });
}
