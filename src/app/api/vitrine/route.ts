import { NextResponse } from "next/server";
import { getActiveVitrineBanners } from "@/lib/vitrine";

// Rota pública (sem senha de admin) — é a própria tela /vitrine, aberta
// numa Smart TV/monitor num ponto físico, que consulta isso periodicamente
// pra saber quais banners mostrar. Não expõe nada sensível, só o que já
// vai aparecer na tela mesmo (título, imagem, link).
export async function GET() {
  const banners = await getActiveVitrineBanners();
  return NextResponse.json({
    banners: banners.map((b) => ({ id: b.id, title: b.title, imageUrl: b.imageUrl, linkUrl: b.linkUrl })),
  });
}
