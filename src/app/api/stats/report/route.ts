import { NextRequest, NextResponse } from "next/server";
import { getPeriodReport } from "@/lib/stats";
import { isAdminAuthorized } from "@/lib/admin-auth";

// Relatório de período pro painel /admin (aba "Relatório") — ?days=15 ou
// ?days=30. Só aceita esses dois valores por enquanto (os dois botões que
// o painel mostra); qualquer outra coisa cai no padrão de 15.
export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const daysParam = req.nextUrl.searchParams.get("days");
  const days = daysParam === "30" ? 30 : 15;
  const report = await getPeriodReport(days);
  return NextResponse.json(report);
}
