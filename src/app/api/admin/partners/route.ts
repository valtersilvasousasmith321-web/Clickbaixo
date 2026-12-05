import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  addPartnerSale,
  createPartner,
  getAllPartners,
  getCommissionPercent,
  getPartnerClicks,
  getPartnerSales,
  setCommissionPercent,
  setPartnerActive,
} from "@/lib/partners";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [partners, clicks, sales, commissionPercent] = await Promise.all([
    getAllPartners(),
    getPartnerClicks(),
    getPartnerSales(),
    getCommissionPercent(),
  ]);

  return NextResponse.json({ partners, clicks, sales, commissionPercent });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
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

  if (action === "register-sale") {
    const partnerId = typeof body?.partnerId === "string" ? body.partnerId : "";
    const offerId = typeof body?.offerId === "string" ? body.offerId : "";
    const offerTitle = typeof body?.offerTitle === "string" ? body.offerTitle : "";
    const saleValue = Number(body?.saleValue);
    const notes = typeof body?.notes === "string" ? body.notes.trim() : undefined;

    if (!partnerId || !offerId || !Number.isFinite(saleValue) || saleValue <= 0) {
      return NextResponse.json({ error: "Dados da venda incompletos." }, { status: 400 });
    }

    const percent = await getCommissionPercent();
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
