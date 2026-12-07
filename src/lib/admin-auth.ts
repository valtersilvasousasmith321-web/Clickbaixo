import type { NextRequest } from "next/server";
import { canAttemptLogin, getClientIp, registerFailedAttempt } from "@/lib/login-rate-limit";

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
 *
 * O limite de tentativas (mesmo contador por IP usado em /api/admin/login,
 * ver src/lib/login-rate-limit.ts) é aplicado aqui também — senão um
 * atacante poderia tentar adivinhar a senha direto nessas rotas (ex.:
 * DELETE /api/offers/[id]) sem nunca passar pelo endpoint de login,
 * ignorando o limite de tentativas de lá.
 */
export async function isAdminAuthorized(req: NextRequest): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;

  const ip = getClientIp(req);
  if (!(await canAttemptLogin(ip))) return false;

  const provided = req.headers.get("x-admin-password");
  if (!provided) return false;

  if (provided !== expected) {
    await registerFailedAttempt(ip);
    return false;
  }

  return true;
}
