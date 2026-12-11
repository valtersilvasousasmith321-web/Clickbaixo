import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";
import VerificarAnuncioClient from "@/components/VerificarAnuncioClient";

export const metadata: Metadata = { title: "Verificar anúncio — VIP" };
export const dynamic = "force-dynamic";

// Área nova e separada da busca personalizada, a pedido do usuário
// (2026-12-11): assinante VIP cola aqui um link de anúncio/produto que
// viu em outro lugar (não é da base de ofertas do Clickbaixo) pra receber
// uma checagem automática na hora — ver lib/ad-fraud-check.ts.
export default async function VerificarAnuncioPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("vip_session")?.value;
  const email = await getVipSessionEmail(token);
  if (!email) redirect("/vip/entrar");

  const account = await getVipAccount(email);
  if (!account) redirect("/vip/entrar");

  return <VerificarAnuncioClient status={account.status} />;
}
