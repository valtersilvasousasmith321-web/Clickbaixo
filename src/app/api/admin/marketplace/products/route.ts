import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getAllProducts,
  getCommissionPercent,
  setCommissionPercent,
  setProductStatus,
} from "@/lib/marketplace";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [products, commissionPercent] = await Promise.all([getAllProducts(), getCommissionPercent()]);
  return NextResponse.json({ products, commissionPercent });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const action = typeof body?.action === "string" ? body.action : "";

  if (action === "set-commission-percent") {
    const percent = Number(body?.percent);
    if (!Number.isFinite(percent) || percent < 0) {
      return NextResponse.json({ error: "Percentual inválido." }, { status: 400 });
    }
    await setCommissionPercent(percent);
    return NextResponse.json({ ok: true });
  }

  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });

  if (action === "approve") {
    const product = await setProductStatus(id, "approved");
    if (!product) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, product });
  }

  if (action === "reject") {
    const reason = typeof body?.reason === "string" ? body.reason.trim() : undefined;
    const product = await setProductStatus(id, "rejected", reason);
    if (!product) return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true, product });
  }

  return NextResponse.json({ error: "Ação desconhecida." }, { status: 400 });
}
