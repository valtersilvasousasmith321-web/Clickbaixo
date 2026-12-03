"use client";

import { useMemo } from "react";
import type { SeasonalTheme } from "@/lib/themes";

const GLYPH: Record<string, string> = {
  snow: "❄",
  hearts: "💖",
  confetti: "🎊",
  sparks: "✨",
};

/**
 * Overlay visual leve do tema ativo (neve, corações, confete, faíscas).
 * Puramente decorativo — pointer-events: none, não atrapalha cliques.
 */
export default function SeasonalEffect({ effect }: { effect: SeasonalTheme["effect"] }) {
  const items = useMemo(() => {
    if (effect === "none") return [];
    const glyph = GLYPH[effect];
    const count = 22;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 12 + Math.random() * 16,
      duration: 8 + Math.random() * 10,
      delay: -(Math.random() * 15),
      glyph,
    }));
  }, [effect]);

  if (effect === "none" || items.length === 0) return null;

  return (
    <div className="seasonal-effect" aria-hidden="true">
      {items.map((it) => (
        <span
          key={it.id}
          className="fx-item"
          style={{
            left: `${it.left}%`,
            fontSize: `${it.size}px`,
            animationDuration: `${it.duration}s`,
            animationDelay: `${it.delay}s`,
          }}
        >
          {it.glyph}
        </span>
      ))}
    </div>
  );
}
