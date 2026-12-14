import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { setCachedImage } from "@/lib/image-cache";

// Última linha de defesa pra uma foto que o servidor nunca vai conseguir
// baixar sozinho (ex.: parceiro bloqueia pedido vindo de servidor mesmo
// com várias tentativas de Referer — caso do Magalu em 2026-12-14, onde a
// MESMA foto aparece normal no navegador de quem visita o site, mas dá
// "status 404" pro nosso servidor toda vez).
//
// Em vez de ficar tentando mais um jeito de burlar o bloqueio, deixa o
// usuário mandar a foto direto (print, ou salvar a imagem do próprio
// navegador) — convertemos pra JPEG igual a qualquer outra e guardamos no
// mesmo cache persistente (image-cache.ts), pela mesma URL original. Dali
// em diante o catálogo usa essa foto normalmente, como se tivesse
// conseguido baixar sozinho.
export const maxDuration = 30;

const MAX_UPLOAD_BYTES = 6_000_000;

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Envio inválido." }, { status: 400 });
  }

  const imageUrl = form.get("imageUrl");
  const file = form.get("file");
  if (typeof imageUrl !== "string" || !imageUrl) {
    return NextResponse.json({ error: "Falta a URL original da foto." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta o arquivo da foto." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "Arquivo vazio." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Arquivo grande demais." }, { status: 400 });
  }

  try {
    const inputBuf = Buffer.from(await file.arrayBuffer());
    const jpegBuf = await sharp(inputBuf).rotate().jpeg({ quality: 82 }).toBuffer();
    const dataUri = `data:image/jpeg;base64,${jpegBuf.toString("base64")}`;
    await setCachedImage(imageUrl, dataUri);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[cache-imagem-manual] falha ao processar:", err);
    return NextResponse.json({ error: "Não consegui processar essa imagem." }, { status: 500 });
  }
}
