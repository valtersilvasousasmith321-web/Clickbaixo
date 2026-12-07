import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { getOffers } from "@/lib/offers";
import {
  addPartnerSale,
  createPartner,
  getAllPartners,
  getCommissionPercent,
  getOwnProductCommissionPercent,
  getPartnerClicks,
  getPartnerSales,
  setCommissionPercent,
  setOwnProductCommissionPercent,
  setPartnerActive,
} from "@/lib/partners";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [partners, clicks, sales, commissionPercent, ownProductCommissionPercent] =
    await Promise.all([
      getAllPartners(),
      getPartnerClicks(),
      getPartnerSales(),
      getCommissionPercent(),
      getOwnProductCommissionPercent(),
    ]);

  return NextResponse.json({
    partners,
    clicks,
    sales,
    commissionPercent,
    ownProductCommissionPercent,
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "create-partner";

  if (action === "create-partner") {
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const contact = typeof body?.contact === "string" ? body.contact.trim() : "";
    if (!name || !contact) {
      return NextResponse.json({ error: "Nome e contato são obrigatórios." }, { status: 400 });
    }
    const partner = await createPartner({ name, contact });
    return NextResponse.json({ ok: true, partner });
  }

  if (action === "toggle-active") {
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
    await setPartnerActive(id, Boolean(body?.active));
    return NextResponse.json({ ok: true });
  }

  if (action === "set-commission-percent") {
    const percent = Number(body?.percent);
    if (!Number.isFinite(percent) || percent < 0) {
      return NextResponse.json({ error: "Percentual inválido." }, { status: 400 });
    }
    await setCommissionPercent(percent);
    return NextResponse.json({ ok: true });
  }

  if (action === "set-own-product-commission-percent") {
    const percent = Number(body?.percent);
    if (!Number.isFinite(percent) || percent < 0) {
      return NextResponse.json({ error: "Percentual inválido." }, { status: 400 });
    }
    await setOwnProductCommissionPercent(percent);
    return NextResponse.json({ ok: true });
  }

  if (action === "register-sale") {
    const partnerId = typeof body?.partnerId === "string" ? body.partnerId : "";
    const offerId = typeof body?.offerId === "string" ? body.offerId : "";
    const offerTitle = typeof body?.offerTitle === "string" ? body.offerTitle : "";
    const saleValue = Number(body?.saleValue);
    const notes = typeof body?.notes === "string" ? body.notes.trim() : undefined;

    if (!partnerId || !offerId || !Number.isFinite(saleValue) || saleValue <= 0) {
      return NextResponse.json({ error: "Dados da venda incompletos." }, { status: 400 });
    }

    // Olha a oferta de verdade pra saber se é produto próprio — nunca confia
    // nisso vindo direto do cliente, já que decide qual % de comissão vale.
    const offers = await getOffers();
    const offer = offers.find((o) => o.id === offerId);
    const percent = offer?.isOwnProduct
      ? await getOwnProductCommissionPercent()
      : await getCommissionPercent();
    const commissionValue = Math.round(saleValue * (percent / 100) * 100) / 100;
    const sale = await addPartnerSale({
      partnerId,
      offerId,
      offerTitle,
      saleValue,
      commissionValue,
      notes,
    });
    return NextResponse.json({ ok: true, sale });
  }

  return NextResponse.json({ error: "Ação desconhecida." }, { status: 400 });
}
