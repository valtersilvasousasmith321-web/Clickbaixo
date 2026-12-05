"use client";

import { useEffect, useMemo, useState } from "react";
import { SearchIcon, HeartIcon } from "@/components/icons";
import { normalizeSearchText } from "@/lib/normalize-text";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type CategoryKey,
} from "@/lib/categories";
import { FAVORITES_CHANGE_EVENT, isFavorite } from "@/lib/favorites";
import { discountPercent } from "@/components/OfferSection";
import OfferCard from "@/components/OfferCard";
import type { Offer } from "@/lib/offers";

type SortKey = "recentes" | "desconto" | "menor-preco" | "maior-preco";

const SORT_LABELS: Record<SortKey, string> = {
  recentes: "Mais recentes",
  desconto: "Maior desconto",
  "menor-preco": "Menor preço",
  "maior-preco": "Maior preço",
};

const CATEGORY_CHIPS: { key: CategoryKey | "todas"; label: string }[] = [
  { key: "todas", label: "Todas" },
  ...CATEGORY_ORDER.map((key) => ({ key, label: CATEGORY_LABELS[key] })),
];

function sortOffers(list: Offer[], sort: SortKey): Offer[] {
  const sorted = [...list];
  switch (sort) {
    case "desconto":
      return sorted.sort((a, b) => discountPercent(b) - discountPercent(a));
    case "menor-preco":
      return sorted.sort((a, b) => a.priceNew - b.priceNew);
    case "maior-preco":
      return sorted.sort((a, b) => b.priceNew - a.priceNew);
    case "recentes":
    default:
      return sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }
}

export default function SearchFilter({
  clickCounts,
}: {
  clickCounts: Record<string, number>;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "todas">("todas");
  const [sort, setSort] = useState<SortKey>("recentes");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoritesVersion, setFavoritesVersion] = useState(0);
  // Catálogo completo, buscado sob demanda (só quando a pessoa realmente
  // começa a filtrar/buscar) via /api/offers/full — a home só renderiza uma
  // prévia de cada categoria por padrão (ver HOMEPAGE_CATEGORY_PREVIEW_LIMIT
  // em page.tsx), então sem isso a busca só acharia o que já estava na tela.
  const [allOffers, setAllOffers] = useState<Offer[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  const term = normalizeSearchText(query.trim());
  const min = minPrice.trim() === "" ? null : Number(minPrice);
  const max = maxPrice.trim() === "" ? null : Number(maxPrice);
  const hasActiveFilter =
    term !== "" || category !== "todas" || min !== null || max !== null || favoritesOnly;
  const isFavoritesOnlyFilter =
    favoritesOnly && term === "" && category === "todas" && min === null && max === null;

  // Reage a favoritos alterados em qualquer card da página (ex: clique no
  // coração de um OfferCard), re-rodando o filtro quando "Favoritos" estiver ativo.
  useEffect(() => {
    const handler = () => setFavoritesVersion((v) => v + 1);
    window.addEventListener(FAVORITES_CHANGE_EVENT, handler);
    return () => window.removeEventListener(FAVORITES_CHANGE_EVENT, handler);
  }, []);

  // Busca o catálogo completo uma única vez, assim que a pessoa começa a
  // filtrar de verdade (não no carregamento normal da home). O "loading" é
  // derivado (hasActiveFilter && allOffers === null), não guardado à parte,
  // pra não precisar de um setState síncrono logo no início do efeito.
  useEffect(() => {
    if (!hasActiveFilter || allOffers !== null) return;
    let cancelled = false;
    fetch("/api/offers/full")
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data: Offer[]) => {
        if (!cancelled) setAllOffers(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [hasActiveFilter, allOffers]);

  // Enquanto filtrando: esconde as seções da prévia (home) e mostra a
  // grade de resultados dinâmica abaixo. Sem filtro nenhum ativo, mostra a
  // prévia normal de novo — nada de novo foi escondido nesse caso.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    sections.forEach((section) => {
      section.style.display = hasActiveFilter ? "none" : "";
    });
  }, [hasActiveFilter]);

  const filteredResults = useMemo(() => {
    if (!hasActiveFilter || !allOffers) return [];
    const matched = allOffers.filter((offer) => {
      const matchesText = term === "" || normalizeSearchText(offer.title).includes(term);
      const matchesCategory = category === "todas" || offer.category === category;
      const matchesMin = min === null || Number.isNaN(min) || offer.priceNew >= min;
      const matchesMax = max === null || Number.isNaN(max) || offer.priceNew <= max;
      const matchesFavorites = !favoritesOnly || isFavorite(offer.id);
      return matchesText && matchesCategory && matchesMin && matchesMax && matchesFavorites;
    });
    return sortOffers(matched, sort);
    // favoritesVersion não é usado no corpo, mas precisa re-rodar o filtro
    // quando um favorito muda em qualquer lugar da página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allOffers, term, category, min, max, favoritesOnly, sort, favoritesVersion]);

  const isLoadingAll = hasActiveFilter && allOffers === null && !loadError;

  const emptyMessage = loadError
    ? "Não foi possível buscar agora — tenta de novo em instantes."
    : isFavoritesOnlyFilter
    ? "Você ainda não favoritou nenhuma oferta. Toque no coração de um card pra salvar."
    : "Nenhuma oferta encontrada para esse filtro.";

  const announcement = !hasActiveFilter
    ? ""
    : isLoadingAll
    ? "Buscando em todo o catálogo..."
    : filteredResults.length === 0
    ? "Nenhuma oferta encontrada."
    : `${filteredResults.length} ${
        filteredResults.length === 1 ? "oferta encontrada" : "ofertas encontradas"
      }.`;

  // Ordenação — reordena os cards dentro de cada seção (grid), sem afetar
  // visibilidade. Roda de novo sempre que o filtro mudar, porque um card
  // recém-escondido não deve bagunçar a ordem dos que continuam visíveis.
  useEffect(() => {
    const grids = document.querySelectorAll<HTMLElement>("[data-section] .grid");

    grids.forEach((grid) => {
      const cards = Array.from(
        grid.querySelectorAll<HTMLElement>("[data-offer-card]")
      );

      const sorted = [...cards].sort((a, b) => {
        switch (sort) {
          case "desconto":
            return Number(b.dataset.discount ?? 0) - Number(a.dataset.discount ?? 0);
          case "menor-preco":
            return Number(a.dataset.price ?? 0) - Number(b.dataset.price ?? 0);
          case "maior-preco":
            return Number(b.dataset.price ?? 0) - Number(a.dataset.price ?? 0);
          case "recentes":
          default:
            return Number(b.dataset.created ?? 0) - Number(a.dataset.created ?? 0);
        }
      });

      sorted.forEach((card) => grid.appendChild(card));
    });
  }, [sort, query, category, minPrice, maxPrice, favoritesOnly, favoritesVersion]);

  return (
    <div className="search-filter-wrap max-w-3xl mx-auto w-full px-4 sm:px-0 -mt-2 mb-8 relative z-10 flex flex-col gap-3">
      <div className="search-filter-box flex items-center gap-2 rounded-full px-4 py-3">
        <SearchIcon className="w-4 h-4 text-[#16181b]/50 shrink-0" />
        <input
          type="text"
          inputMode="search"
          aria-label="Buscar ofertas por nome"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar ofertas por nome... (ex: celular, TV, notebook)"
          className="bg-transparent outline-none text-sm text-[#16181b] placeholder:text-[#16181b]/55 w-full"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpar busca"
            className="text-[#16181b]/50 hover:text-[#16181b] text-xs font-bold shrink-0"
          >
            ✕
          </button>
        )}
      </div>

      <div className="scroll-row-fade flex items-center gap-2 pb-0.5">
        {CATEGORY_CHIPS.map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setCategory(chip.key)}
            aria-pressed={category === chip.key}
            className={`filter-chip shrink-0 whitespace-nowrap text-xs sm:text-sm font-semibold rounded-full px-3.5 py-1.5 transition-colors ${
              category === chip.key ? "filter-chip-active" : ""
            }`}
          >
            {chip.label}
          </button>
        ))}
        <span
          aria-hidden="true"
          className="h-5 w-px bg-[#16181b]/10 mx-0.5 shrink-0"
        />
        <button
          type="button"
          onClick={() => setFavoritesOnly((v) => !v)}
          aria-pressed={favoritesOnly}
          aria-label="Mostrar somente ofertas favoritadas"
          className={`filter-chip shrink-0 whitespace-nowrap text-xs sm:text-sm font-semibold rounded-full px-3.5 py-1.5 transition-colors inline-flex items-center gap-1.5 ${
            favoritesOnly ? "filter-chip-active" : ""
          }`}
        >
          <HeartIcon className={`w-3.5 h-3.5 shrink-0 ${favoritesOnly ? "" : "text-[#16181b]/60"}`} />
          Favoritos
        </button>
      </div>

      <div className="scroll-row-fade flex items-center gap-2 pb-0.5">
        <label className="filter-select shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm">
          <span className="text-[#16181b]/65 shrink-0">Ordenar:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="bg-transparent outline-none text-[#16181b]"
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key} className="bg-white text-[#16181b]">
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-select shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm">
          <span className="text-[#16181b]/65 shrink-0">De R$</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
            className="bg-transparent outline-none text-[#16181b] w-16"
            aria-label="Preço mínimo"
          />
        </label>

        <label className="filter-select shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm">
          <span className="text-[#16181b]/65 shrink-0">Até R$</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="sem limite"
            className="bg-transparent outline-none text-[#16181b] w-24"
            aria-label="Preço máximo"
          />
        </label>
      </div>

      <span className="sr-only" aria-live="polite" role="status">
        {announcement}
      </span>

      {hasActiveFilter && allOffers !== null && !loadError && filteredResults.length === 0 && (
        <p className="text-center text-[#16181b]/60 text-sm py-6">{emptyMessage}</p>
      )}

      {hasActiveFilter && isLoadingAll && (
        <p className="text-center text-[#16181b]/55 text-sm py-6">
          Buscando em todo o catálogo...
        </p>
      )}

      {hasActiveFilter && loadError && allOffers === null && (
        <p className="text-center text-[#16181b]/60 text-sm py-6">{emptyMessage}</p>
      )}

      {hasActiveFilter && filteredResults.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mt-2">
          {filteredResults.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              clickCount={clickCounts[offer.id] ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
