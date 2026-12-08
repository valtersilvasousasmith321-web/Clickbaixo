import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { syncPendingFileChanges } from "@/lib/offers";

// POST: corrige, no Redis (produção ao vivo), a categoria e/ou as tags de
// qualquer oferta que já foi sincronizada mas teve um desses dois campos
// alterado depois direto em data/offers.json (ex.: marcar uma oferta
// antiga como "natal"). Sem isso, editar o arquivo depois que a oferta já
// está no ar não aparece sozinho, porque a sincronização normal só
// adiciona ofertas NOVAS — nunca atualiza uma que já existe no Redis. Não
// mexe em preço, título, imagem ou qualquer outro campo.
export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const changes = await syncPendingFileChanges();
  return NextResponse.json({ ok: true, changes });
}
