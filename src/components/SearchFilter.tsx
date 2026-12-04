"use client";

import { useEffect, useRef, useState } from "react";
import { SearchIcon, HeartIcon } from "@/components/icons";
import { normalizeSearchText } from "@/lib/normalize-text";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type CategoryKey,
} from "@/lib/categories";
import { FAVORITES_CHANGE_EVENT } from "@/lib/favorites";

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

export default function SearchFilter() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "todas">("todas");
  const [sort, setSort] = useState<SortKey>("recentes");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoritesVersion, setFavoritesVersion] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const emptyMsgRef = useRef<HTMLParagraphElement | null>(null);

  // Reage a favoritos alterados em qualquer card da página (ex: clique no
  // coração de um OfferCard), re-rodando o filtro quando "Favoritos" estiver ativo.
  useEffect(() => {
    const handler = () => setFavoritesVersion((v) => v + 1);
    window.addEventListener(FAVORITES_CHANGE_EVENT, handler);
    return () => window.removeEventListener(FAVORITES_CHANGE_EVENT, handler);
  }, []);

  // Filtro (busca + categoria + faixa de preço + favoritos) — mostra/esconde
  // cards e seções, sem reordenar nada.
  useEffect(() => {
    const term = normalizeSearchText(query.trim());
    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);
    const cards = document.querySelectorAll<HTMLElement>("[data-offer-card]");
    let visibleCount = 0;

    cards.forEach((card) => {
      const title = card.dataset.title ?? "";
      const cardCategory = card.dataset.category ?? "";
      const price = Number(card.dataset.price ?? "0");
      const isFavorited = card.dataset.favorite === "true";

      const matchesText = term === "" || title.includes(term);
      const matchesCategory = category === "todas" || cardCategory === category;
      const matchesMin = min === null || Number.isNaN(min) || price >= min;
      const matchesMax = max === null || Number.isNaN(max) || price <= max;
      const matchesFavorites = !favoritesOnly || isFavorited;

      const matches =
        matchesText && matchesCategory && matchesMin && matchesMax && matchesFavorites;
      card.style.display = matches ? "" : "none";
      if (matches) visibleCount += 1;
    });

    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    let visibleSections = 0;
    sections.forEach((section) => {
      const visibleCards = section.querySelectorAll<HTMLElement>(
        '[data-offer-card]:not([style*="display: none"])'
      );
      const hasActiveFilter =
        term !== "" || category !== "todas" || min !== null || max !== null || favoritesOnly;
      const shouldHide = hasActiveFilter && visibleCards.length === 0;
      section.style.display = shouldHide ? "none" : "";
      if (!shouldHide) visibleSections += 1;
    });

    const hasActiveFilter =
      term !== "" || category !== "todas" || min !== null || max !== null || favoritesOnly;
    const isFavoritesOnlyFilter =
      favoritesOnly && term === "" && category === "todas" && min === null && max === null;

    if (emptyMsgRef.current) {
      emptyMsgRef.current.style.display =
        hasActiveFilter && visibleSections === 0 ? "" : "none";
      emptyMsgRef.current.textContent = isFavoritesOnlyFilter
        ? "Você ainda não favoritou nenhuma oferta. Toque no coração de um card pra salvar."
        : "Nenhuma oferta encontrada para esse filtro.";
    }

    if (!hasActiveFilter) {
      setAnnouncement("");
    } else {
      setAnnouncement(
        visibleCount === 0
          ? "Nenhuma oferta encontrada."
          : `${visibleCount} ${visibleCount === 1 ? "oferta encontrada" : "ofertas encontradas"}.`
      );
    }
  }, [query, category, minPrice, maxPrice, favoritesOnly, favoritesVersion]);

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
        <SearchIcon className="w-4 h-4 text-[#16181b]/40 shrink-0" />
        <input
          type="text"
          inputMode="search"
          aria-label="Buscar ofertas por nome"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar ofertas por nome... (ex: celular, TV, notebook)"
          className="bg-transparent outline-none text-sm text-[#16181b] placeholder:text-[#16181b]/35 w-full"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpar busca"
            className="text-[#16181b]/40 hover:text-[#16181b] text-xs font-bold shrink-0"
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
          <span className="text-[#16181b]/55 shrink-0">Ordenar:</span>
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
          <span className="text-[#16181b]/55 shrink-0">De R$</span>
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
          <span className="text-[#16181b]/55 shrink-0">Até R$</span>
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

      <p
        ref={emptyMsgRef}
        style={{ display: "none" }}
        className="text-center text-[#16181b]/40 text-sm"
      >
        Nenhuma oferta encontrada para esse filtro.
      </p>
      <span className="sr-only" aria-live="polite" role="status">
        {announcement}
      </span>
    </div>
  );
}
