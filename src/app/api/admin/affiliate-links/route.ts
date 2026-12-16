import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getAffiliateLinks,
  addAffiliateLink,
  deleteAffiliateLink,
  getAuditEntries,
  addAuditEntry,
  deleteAuditEntry,
} from "@/lib/affiliate-links";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const [links, audit] = await Promise.all([getAffiliateLinks(), getAuditEntries()]);
  return NextResponse.json({ links, audit });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));

  if (body.action === "add-link") {
    if (!body.store || !body.url) {
      return NextResponse.json({ error: "store e url são obrigatórios" }, { status: 400 });
    }
    const link = await addAffiliateLink(String(body.store), String(body.url));
    return NextResponse.json({ link });
  }

  if (body.action === "add-audit") {
    if (!body.store || !body.date) {
      return NextResponse.json({ error: "store e date são obrigatórios" }, { status: 400 });
    }
    const entry = await addAuditEntry({
      store: String(body.store),
      date: String(body.date),
      clicks: body.clicks != null && body.clicks !== "" ? Number(body.clicks) : null,
      orders: body.orders != null && body.orders !== "" ? Number(body.orders) : null,
      earnings: body.earnings != null && body.earnings !== "" ? Number(body.earnings) : null,
      notes: body.notes ? String(body.notes) : undefined,
    });
    return NextResponse.json({ entry });
  }

  return NextResponse.json({ error: "action inválida" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  if (body.linkId) {
    await deleteAffiliateLink(String(body.linkId));
    return NextResponse.json({ ok: true });
  }
  if (body.auditId) {
    await deleteAuditEntry(String(body.auditId));
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "linkId ou auditId obrigatório" }, { status: 400 });
}
