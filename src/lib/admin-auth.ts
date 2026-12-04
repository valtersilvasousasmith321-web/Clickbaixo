import type { NextRequest } from "next/server";

/**
 * Checagem de autenticação do painel admin.
 *
 * Importante: isso só funciona se ADMIN_PASSWORD estiver configurada na
 * Vercel como variável de ambiente SEM o prefixo NEXT_PUBLIC_ — variáveis
 * com esse prefixo são embutidas no JS público do site e qualquer pessoa
 * consegue lê-las, então nunca devem ser usadas para proteger rotas.
 *
 * Se ADMIN_PASSWORD não estiver configurada, bloqueia tudo por segurança
 * (fail closed) em vez de deixar a rota aberta.
 */
export function isAdminAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;

  const provided = req.headers.get("x-admin-password");
  if (!provided) return false;

  return provided === expected;
}
