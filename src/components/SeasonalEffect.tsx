"use client";

import { useMemo } from "react";
import type { SeasonalTheme } from "@/lib/themes";
import {
  SnowflakeIcon,
  OrnamentIcon,
  SleighIcon,
  HeartIcon,
  SparkleIcon,
  EggIcon,
} from "@/components/icons";

type Effect = SeasonalTheme["effect"];

type Particle = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  opacity: number;
  kind: "snowflake" | "ornament" | "heart" | "egg" | "sparkle" | "rect";
};

const CONFETTI_COLORS = ["#ffd166", "#06d6a0", "#ef476f", "#4cc9f0", "#ffffff"];
const PASCOA_COLORS = ["#ffd6e0", "#fff3b0", "#c7f0d8", "#bde0fe", "#ffe8cc"];

function buildParticles(effect: Effect): Particle[] {
  if (effect === "none") return [];

  // Natal usa bem menos bolinhas grandes do que antes — numa tela cheia de
  // texto e cartões de oferta, blobs coloridos grandes demais (ou demais
  // deles) acabam cobrindo botões e produtos e parecem bagunça, não decoração.
  const count = effect === "natal" ? 16 : 14;

  return Array.from({ length: count }, (_, i) => {
    let kind: Particle["kind"] = "rect";
    let color = "#ffffff";
    let size = 8;
    let opacity = 0.55;

    switch (effect) {
      case "natal":
        // mistura flocos de neve pequenos com bolinhas de Natal coloridas
        if (i % 4 === 0) {
          kind = "ornament";
          color = ["#c23b3b", "#e0b84b", "#2f7d4f", "#c23b3b"][Math.floor(i / 4) % 4];
          size = 15 + Math.random() * 6; // pequena o bastante pra não tampar os cartões
          opacity = 0.45; // mais discreta — é enfeite, não deve competir com o conteúdo
        } else {
          kind = "snowflake";
          // azul-gelo em vez de branco puro: continua visível tanto sobre o
          // hero escuro quanto sobre o corpo branco da página mais abaixo.
          color = "#6fa8c9";
          size = 11 + Math.random() * 6;
          opacity = 0.5;
        }
        break;
      case "pascoa":
        kind = "egg";
        color = PASCOA_COLORS[i % PASCOA_COLORS.length];
        size = 14 + Math.random() * 6;
        opacity = 0.55;
        break;
      case "hearts":
        kind = "heart";
        color = i % 2 === 0 ? "#ff8fab" : "#ffb3c6";
        size = 12 + Math.random() * 6;
        opacity = 0.55;
        break;
      case "sparks":
        kind = "sparkle";
        color = i % 2 === 0 ? "#ffd700" : "#ffb000";
        size = 10 + Math.random() * 6;
        opacity = 0.6;
        break;
      case "confetti":
      default:
        kind = "rect";
        color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        size = 6 + Math.random() * 6;
        opacity = 0.5;
        break;
    }

    return {
      id: i,
      left: Math.random() * 100,
      size,
      duration: 9 + Math.random() * 10,
      delay: -(Math.random() * 16),
      color,
      opacity,
      kind,
    };
  });
}

function ParticleIcon({ kind, color }: { kind: Particle["kind"]; size: number; color: string }) {
  // w-full/h-full faz o ícone preencher o <span> pai (que já tem o tamanho
  // calculado em buildParticles via width/height inline) — sem isso, o SVG
  // ficava no tamanho padrão do navegador, sempre pequeno, ignorando "size".
  const iconClass = "block w-full h-full";
  switch (kind) {
    case "snowflake":
      return <SnowflakeIcon className={iconClass} />;
    case "ornament":
      return <OrnamentIcon className={iconClass} />;
    case "heart":
      return <HeartIcon className={iconClass} />;
    case "egg":
      return <EggIcon className={iconClass} />;
    case "sparkle":
      return <SparkleIcon className={iconClass} />;
    case "rect":
    default:
      return <span className="block w-full h-full rounded-[2px]" style={{ background: color }} />;
  }
}

/**
 * Overlay visual leve do tema ativo — partículas caindo (neve, bolinhas de
 * Natal, corações, ovos de Páscoa, confete, faíscas) + o trenó do Papai
 * Noel cruzando a tela no Natal. Puramente decorativo (pointer-events: none).
 */
export default function SeasonalEffect({ effect }: { effect: Effect }) {
  const items = useMemo(() => buildParticles(effect), [effect]);

  if (effect === "none" || items.length === 0) return null;

  return (
    <div className="seasonal-effect" aria-hidden="true">
      {items.map((it) => (
        <span
          key={it.id}
          className="fx-item"
          style={{
            left: `${it.left}%`,
            width: `${it.size}px`,
            height: `${it.size}px`,
            color: it.color,
            opacity: it.opacity,
            animationDuration: `${it.duration}s`,
            animationDelay: `${it.delay}s`,
          }}
        >
          <ParticleIcon kind={it.kind} size={it.size} color={it.color} />
        </span>
      ))}

      {effect === "natal" && (
        <div className="sleigh-fly">
          {/* espelhado: a rena fica na frente (lado pro qual o trenó anda) em vez de atrás sendo "empurrada" */}
          <SleighIcon className="w-28 h-12 text-white/90 -scale-x-100" />
        </div>
      )}
    </div>
  );
}
