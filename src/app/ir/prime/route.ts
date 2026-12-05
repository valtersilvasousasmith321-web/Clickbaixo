import { NextRequest, NextResponse } from "next/server";
import { getPartner, trackPartnerClick } from "@/lib/partners";

// Redirecionamento rastreado pro link de afiliado do Amazon Prime (mesmo
// link usado no banner da home, mesma tag de afiliado) — existe só pra dar
// aos parceiros um link deles próprios pra compartilhar essa oferta
// também, sem mexer no banner normal do site (que continua linkando direto,
// sem passar por aqui).
const PRIME_URL = "https://www.amazon.com.br/amazonprime?tag=valterviagens-20";

export async function GET(req: NextRequest) {
  const partnerId = req.nextUrl.searchParams.get("p");

  if (partnerId) {
    const partner = await getPartner(partnerId);
    if (partner) {
      await trackPartnerClick(partnerId, "amazon-prime", "Amazon Prime (teste grátis)");
    }
  }

  return NextResponse.redirect(PRIME_URL);
}
