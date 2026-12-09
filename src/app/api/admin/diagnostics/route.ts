import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { diagnoseOffers, purgeOffer, getGhostFileEntries } from "@/lib/offers";

// GET: lista ofertas problemáticas — duplicadas (mesmo título, mais de uma
// cópia) ou "fantasmas" (estão no arquivo local mas nunca sincronizaram pro
// Redis, então não aparecem no site ao vivo). Ver diagnoseOffers() em
// src/lib/offers.ts pro critério usado.
//
// "deletedFileEntries" é outra coisa: são linhas do arquivo histórico que
// JÁ foram apagadas de vez do ar há algum tempo (continuam escritas no
// arquivo só porque ele é "append-only" por segurança) — só informativo,
// pra decidir uma limpeza manual do arquivo. Não afeta o site ao vivo de
// nenhuma forma.
export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const [problems, deletedFileEntries] = await Promise.all([
    diagnoseOffers(),
    getGhostFileEntries(),
  ]);
  return NextResponse.json({ problems, deletedFileEntries });
}

// POST { ids: string[] }: apaga de vez as ofertas selecionadas (do Redis, se
// estiverem no ar, e marcando como excluídas pra nunca mais ressincronizar
// do arquivo).
export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const ids: string[] = Array.isArray(body?.ids)
    ? body.ids.filter((x: unknown): x is string => typeof x === "string")
    : [];

  if (ids.length === 0) {
    return NextResponse.json({ error: "Nenhum id enviado." }, { status: 400 });
  }

  for (const id of ids) {
    await purgeOffer(id);
  }

  return NextResponse.json({ ok: true, removed: ids.length });
}
