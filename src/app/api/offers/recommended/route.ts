import { NextRequest, NextResponse } from "next/server";
import { getActiveOffers, Offer } from "@/lib/offers";
import { getApprovedProductsAsOffers } from "@/lib/marketplace";
import { getTopCategory } from "@/lib/interests";
import { balanceByStore, discountPercent } from "@/components/OfferSection";

// Seção "Recomendado pra você" da home: usa o perfil de interesse por
// categoria já coletado em cada clique (ver src/lib/interests.ts, que até
// agora só alimentava a segmentação de notificação push) pra mostrar, logo
// na home, mais ofertas da categoria que aquele aparelho mais clica.
//
// Sem deviceId reconhecido ou sem nenhuma categoria de interesse ainda
// registrada, devolve uma lista vazia — o componente no cliente
// (RecommendedSection.tsx) simplesmente não renderiza nada nesse caso, sem
// nenhum "erro" visível pro visitante.

const RECOMMENDED_LIMIT = 8;

export async function GET(req: NextRequest) {
  const deviceId = req.nextUrl.searchParams.get("deviceId");
  if (!deviceId) {
    return NextResponse.json({ category: null, offers: [] });
  }

  const category = await getTopCategory(deviceId);
  if (!category) {
    return NextResponse.json({ category: null, offers: [] });
  }

  const [baseOffers, marketplaceOffers] = await Promise.all([
    getActiveOffers(),
    getApprovedProductsAsOffers(),
  ]);
  const offers: Offer[] = [...baseOffers, ...marketplaceOffers].filter(
    (o) => o.category === category
  );

  if (offers.length === 0) {
    return NextResponse.json({ category: null, offers: [] });
  }

  const ordered = balanceByStore(
    offers,
    (a, b) => discountPercent(b) - discountPercent(a)
  ).slice(0, RECOMMENDED_LIMIT);

  return NextResponse.json({ category, offers: ordered });
}
