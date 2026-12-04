"use client";

import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "@/components/icons";
import { normalizeSearchText } from "@/lib/normalize-text";

export default function SearchFilter() {
  const [query, setQuery] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const emptyMsgRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const term = normalizeSearchText(query.trim());
    const cards = document.querySelectorAll<HTMLElement>("[data-offer-card]");
    let visibleCount = 0;

    cards.forEach((card) => {
      const title = card.dataset.title ?? "";
      const matches = term === "" || title.includes(term);
      card.style.display = matches ? "" : "none";
      if (matches) visibleCount += 1;
    });

    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    sections.forEach((section) => {
      const visibleCards = section.querySelectorAll<HTMLElement>(
        '[data-offer-card]:not([style*="display: none"])'
      );
      section.style.display = term !== "" && visibleCards.length === 0 ? "none" : "";
    });

    if (emptyMsgRef.current) {
      emptyMsgRef.current.style.display = term !== "" && visibleCount === 0 ? "" : "none";
    }

    if (term === "") {
      setAnnouncement("");
    } else {
      setAnnouncement(
        visibleCount === 0
          ? "Nenhuma oferta encontrada."
          : `${visibleCount} ${visibleCount === 1 ? "oferta encontrada" : "ofertas encontradas"}.`
      );
    }
  }, [query]);

  return (
    <div className="search-filter-wrap max-w-xl mx-auto w-full px-4 sm:px-0 -mt-2 mb-8 relative z-10">
      <div className="search-filter-box flex items-center gap-2 rounded-full px-4 py-3">
        <SearchIcon className="w-4 h-4 text-white/40 shrink-0" />
        <input
          type="text"
          inputMode="search"
          aria-label="Buscar ofertas por nome"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar ofertas por nome... (ex: celular, TV, notebook)"
          className="bg-transparent outline-none text-sm text-white placeholder:text-white/35 w-full"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpar busca"
            className="text-white/40 hover:text-white text-xs font-bold shrink-0"
          >
            ✕
          </button>
        )}
      </div>
      <p
        ref={emptyMsgRef}
        style={{ display: "none" }}
        className="text-center text-white/40 text-sm mt-4"
      >
        Nenhuma oferta encontrada para essa busca.
      </p>
      <span className="sr-only" aria-live="polite" role="status">
        {announcement}
      </span>
    </div>
  );
}
