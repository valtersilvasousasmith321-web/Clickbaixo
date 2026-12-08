"use client";

import { useEffect, useState } from "react";
import type { Offer } from "@/lib/offers";
import { getDeviceId } from "@/lib/device-id";
import { Section } from "@/components/OfferSection";
import { CATEGORY_LABELS, CATEGORY_CLASS } from "@/lib/categories";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { SparkleIcon } from "@/components/icons";

// Seção personalizada da home: some pra quem o site ainda não tem nenhum
// histórico de clique (maioria dos visitantes novos) e aparece, logo
// abaixo de "Promoções Imperdíveis", só pra quem já mostrou interesse numa
// categoria específica — com as melhores ofertas dela. Busca client-side
// porque o ID do aparelho (ver device-id.ts) só existe no localStorage do
// navegador, não dá pra saber no servidor durante o render da página.

export default function RecommendedSection({
  clickCounts,
}: {
  clickCounts: Record<string, number>;
}) {
  const [category, setCategory] = useState<Offer["category"] | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    const deviceId = getDeviceId();
    if (!deviceId) return;
    fetch(`/api/offers/recommended?deviceId=${encodeURIComponent(deviceId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.category || !Array.isArray(data.offers) || data.offers.length === 0) return;
        setCategory(data.category);
        setOffers(data.offers);
      })
      .catch(() => {
        // falha silenciosa — a home funciona normalmente sem essa seção
      });
  }, []);

  if (!category || offers.length === 0) return null;

  const Icon = CATEGORY_ICONS[category] ?? SparkleIcon;

  return (
    <Section
      id="recomendado-pra-voce"
      Icon={Icon}
      title={`Recomendado pra Você em ${CATEGORY_LABELS[category]}`}
      offers={offers}
      colorClass={CATEGORY_CLASS[category]}
      clickCounts={clickCounts}
      description="Selecionado com base no que você mais confere aqui no Clickbaixo."
    />
  );
}
