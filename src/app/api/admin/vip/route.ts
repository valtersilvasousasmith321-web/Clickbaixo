import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getAllVipAccounts,
  getReferralRewards,
  getSearchRequests,
  markSearchRequestResolved,
} from "@/lib/vip";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const [accounts, searchRequests, referralRewards] = await Promise.all([
    getAllVipAccounts(),
    getSearchRequests(),
    getReferralRewards(),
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

  return NextResponse.json({ accounts: safeAccounts, searchRequests, referralRewards });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) {
    return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
  }

  await markSearchRequestResolved(id);
  return NextResponse.json({ ok: true });
}
