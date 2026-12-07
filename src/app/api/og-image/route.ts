import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { isOgImageAllowedHostname } from "@/lib/seo";

export const runtime = "nodejs";

// O WhatsApp (e vários outros crawlers de preview de link) nem sempre
// carrega a imagem original de um parceiro (ex.: .webp, ou uma CDN como a
// da Amazon que negocia formato por Accept e pode devolver AVIF/WebP numa
// URL ".jpg"). Em vez de trocar o formato da imagem original (usada
// também no card do site, onde webp/avif é ótimo), essa rota busca a
// imagem de verdade e devolve uma versão convertida pra JPEG só pra usar
// como og:image — ver src/lib/seo.ts (ogImageUrl) e
// src/app/oferta/[id]/page.tsx.
//
// Só aceita buscar de domínios que a gente já confia (os mesmos CDNs de
// parceiro liberados em next.config.ts pro componente Image, lista
// compartilhada em src/lib/seo.ts) — sem essa lista, essa rota viraria um
// proxy aberto pra buscar qualquer URL https.

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src");
  if (!src) {
    return NextResponse.json({ error: "src obrigatório" }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return NextResponse.json({ error: "src inválido" }, { status: 400 });
  }

  if (url.protocol !== "https:" || !isOgImageAllowedHostname(url.hostname)) {
    return NextResponse.json({ error: "domínio não permitido" }, { status: 400 });
  }

  try {
    // Algumas CDNs de parceiro (ex.: a-static.mlcdn.com.br, da Magalu) têm
    // proteção anti-bot mais estrita que a da Amazon/Mercado Livre e
    // recusam um User-Agent "de robô" — por isso aqui finge ser um
    // navegador de verdade (headers de Accept inclusos), em vez de se
    // identificar como o Clickbaixo. É só um proxy de imagem pública do
    // próprio produto, não tem nada de enganoso nisso.
    const upstream = await fetch(url.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
    });
    if (!upstream.ok) throw new Error("falha ao buscar imagem original");

    const original = Buffer.from(await upstream.arrayBuffer());
    const jpeg = await sharp(original).flatten({ background: "#ffffff" }).jpeg({ quality: 82 }).toBuffer();

    return new NextResponse(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        // Convertida uma vez, serve em cache por bastante tempo — a foto de
        // um produto cadastrado não muda.
        "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
      },
    });
  } catch {
    // Se buscar ou converter a imagem falhar por qualquer motivo (CDN do
    // parceiro fora do ar, bloqueio temporário, formato que o sharp não
    // entende etc.), melhor redirecionar pra imagem original do que deixar
    // o og:image apontando pra uma URL que devolve erro — um preview que
    // pode não carregar perfeito em 100% dos apps é melhor do que um
    // preview garantidamente quebrado.
    return NextResponse.redirect(url.toString(), { status: 302 });
  }
}
