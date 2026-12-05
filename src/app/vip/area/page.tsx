import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";
import VipAreaClient from "@/components/VipAreaClient";

export const metadata: Metadata = { title: "Minha área VIP" };
export const dynamic = "force-dynamic";

export default async function VipAreaPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("vip_session")?.value;
  const email = await getVipSessionEmail(token);
  if (!email) redirect("/vip/entrar");

  const account = await getVipAccount(email);
  if (!account) redirect("/vip/entrar");

  return (
    <VipAreaClient
      name={account.name}
      email={account.email}
      status={account.status}
      referralCode={account.referralCode}
    />
  );
}
