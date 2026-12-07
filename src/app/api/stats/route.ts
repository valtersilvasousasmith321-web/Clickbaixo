import { NextRequest, NextResponse } from "next/server";
import { getStatsSummary } from "@/lib/stats";
import { isAdminAuthorized } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const summary = await getStatsSummary();
  return NextResponse.json(summary);
}
