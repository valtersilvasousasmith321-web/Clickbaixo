import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  addVitrineBanner,
  deleteVitrineBanner,
  getAllVitrineBanners,
  swapVitrineBannerOrder,
  updateVitrineBanner,
} from "@/lib/vitrine";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const banners = await getAllVitrineBanners();
  return NextResponse.json({ banners });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json();

  if (body.action === "add") {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    const linkUrl = typeof body.linkUrl === "string" ? body.linkUrl.trim() : "";
    if (!title || !imageUrl) {
      return NextResponse.json({ error: "título e imagem são obrigatórios" }, { status: 400 });
    }
    const banner = await addVitrineBanner(title, imageUrl, linkUrl || undefined);
    return NextResponse.json({ banner });
  }

  if (body.action === "toggle") {
    if (typeof body.id !== "string" || typeof body.enabled !== "boolean") {
      return NextResponse.json({ error: "id e enabled são obrigatórios" }, { status: 400 });
    }
    const banner = await updateVitrineBanner(body.id, { enabled: body.enabled });
    return NextResponse.json({ banner });
  }

  if (body.action === "reorder") {
    if (typeof body.id !== "string" || (body.direction !== "up" && body.direction !== "down")) {
      return NextResponse.json({ error: "id e direction são obrigatórios" }, { status: 400 });
    }
    await swapVitrineBannerOrder(body.id, body.direction);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "action inválida" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  if (typeof body.id !== "string") {
    return NextResponse.json({ error: "id é obrigatório" }, { status: 400 });
  }
  await deleteVitrineBanner(body.id);
  return NextResponse.json({ ok: true });
}
