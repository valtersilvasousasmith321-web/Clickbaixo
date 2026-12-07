import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";
import { getActiveOffers } from "@/lib/offers";
import { balanceByStore } from "@/components/OfferSection";
import VipAreaClient from "@/components/VipAreaClient";

export const metadata: Metadata = { title: "Minha área VIP" };
export const dynamic = "force-dynamic";

// Quantas ofertas mostrar na grade "Promoções em destaque" dentro da área
// VIP — é a mesma base de ofertas do site inteiro, só que curada (melhor
// desconto, balanceada por loja) e sem nenhum anúncio no meio, diferente da
// home pública.
const VIP_HIGHLIGHT_LIMIT = 16;

export default async function VipAreaPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("vip_session")?.value;
  const email = await getVipSessionEmail(token);
  if (!email) redirect("/vip/entrar");

  const account = await getVipAccount(email);
  if (!account) redirect("/vip/entrar");

  const allOffers = await getActiveOffers();
  const highlightOffers = balanceByStore(allOffers).slice(0, VIP_HIGHLIGHT_LIMIT);

  return (
    <VipAreaClient
      name={account.name}
      email={account.email}
      status={account.status}
      referralCode={account.referralCode}
      offers={highlightOffers}
    />
  );
}
