import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getAdChecks,
  getAllVipAccounts,
  getReferralRewards,
  getSearchRequests,
  markAdCheckReviewed,
  markSearchRequestResolved,
} from "@/lib/vip";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [accounts, searchRequests, referralRewards, adChecks] = await Promise.all([
    getAllVipAccounts(),
    getSearchRequests(),
    getReferralRewards(),
    getAdChecks(),
  ]);

  // Nunca manda o hash da senha nem o CPF completo pro painel.
  const safeAccounts = accounts.map((a) => ({
    email: a.email,
    name: a.name,
    phone: a.phone,
    status: a.status,
    createdAt: a.createdAt,
    referralCode: a.referralCode,
    referredBy: a.referredBy,
  }));

  return NextResponse.json({ accounts: safeAccounts, searchRequests, referralRewards, adChecks });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const kind = typeof body?.kind === "string" ? body.kind : "busca";
  if (!id) {
    return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
  }

  if (kind === "adcheck") {
    await markAdCheckReviewed(id);
  } else {
    await markSearchRequestResolved(id);
  }
  return NextResponse.json({ ok: true });
}
