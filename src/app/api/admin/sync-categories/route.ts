import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { syncCategoriesFromFile } from "@/lib/offers";

// POST: corrige, no Redis (produção ao vivo), a categoria de qualquer
// oferta que já foi sincronizada mas teve a categoria alterada depois
// direto em data/offers.json. Sem isso, mudar a categoria só no arquivo
// não aparece no site, porque a sincronização normal só adiciona ofertas
// NOVAS — nunca atualiza uma que já existe no Redis. Não mexe em preço,
// título ou qualquer outro campo.
export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req))) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }
  const changes = await syncCategoriesFromFile();
  return NextResponse.json({ ok: true, changes });
}
