// Motor de temas sazonais do Clickbaixo.
// Cada tema define uma janela de datas (mês/dia, sem ano) e as variáveis
// visuais que o site troca automaticamente. Fora de qualquer janela,
// cai no tema "default".

export type ThemeId =
  | "default"
  | "natal"
  | "ano-novo"
  | "carnaval"
  | "dia-das-maes"
  | "dia-dos-pais"
  | "dia-das-criancas"
  | "black-friday";

export interface ThemeWindow {
  // mês 1-12, dia 1-31. Se startMonth > endMonth, a janela cruza o fim do ano.
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

export interface SeasonalTheme {
  id: ThemeId;
  label: string;
  window: ThemeWindow | null; // null = tema default, sem janela
  colors: {
    bgGradientFrom: string;
    bgGradientTo: string;
    primary: string;
    primaryHover: string;
    accent: string;
    cardBg: string;
    cardBorder: string;
    textOnPrimary: string;
  };
  effect: "snow" | "hearts" | "confetti" | "sparks" | "none";
  banner: string; // texto curto de topo de página
}

export const THEMES: SeasonalTheme[] = [
  {
    id: "natal",
    label: "Natal",
    window: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 26 },
    colors: {
      bgGradientFrom: "#0b2e1f",
      bgGradientTo: "#154d32",
      primary: "#c23b3b",
      primaryHover: "#a62f2f",
      accent: "#e0b84b",
      cardBg: "#0f3a26",
      cardBorder: "#1f6b45",
      textOnPrimary: "#ffffff",
    },
    effect: "snow",
    banner: "🎄 Ofertas de Natal — aproveite antes que acabe!",
  },
  {
    id: "ano-novo",
    label: "Ano Novo",
    window: { startMonth: 12, startDay: 27, endMonth: 1, endDay: 2 },
    colors: {
      bgGradientFrom: "#0b1033",
      bgGradientTo: "#1a1f52",
      primary: "#d4af37",
      primaryHover: "#b8962e",
      accent: "#8f5fe8",
      cardBg: "#141a46",
      cardBorder: "#2e3578",
      textOnPrimary: "#ffffff",
    },
    effect: "confetti",
    banner: "🎆 Comece o ano com as melhores ofertas",
  },
  {
    id: "carnaval",
    label: "Carnaval",
    // janela fixa aproximada; ajustar ano a ano se quiser precisão exata da data móvel
    window: { startMonth: 2, startDay: 10, endMonth: 2, endDay: 25 },
    colors: {
      bgGradientFrom: "#2c0b3d",
      bgGradientTo: "#5c1a7a",
      primary: "#ff5fa2",
      primaryHover: "#e34b8c",
      accent: "#ffd23f",
      cardBg: "#3a1250",
      cardBorder: "#7a2ea0",
      textOnPrimary: "#ffffff",
    },
    effect: "confetti",
    banner: "🎉 Promoções de Carnaval",
  },
  {
    id: "dia-das-maes",
    label: "Dia das Mães",
    window: { startMonth: 5, startDay: 1, endMonth: 5, endDay: 12 },
    colors: {
      bgGradientFrom: "#3a0f24",
      bgGradientTo: "#6b1d42",
      primary: "#e8588a",
      primaryHover: "#d1467a",
      accent: "#ffd6e6",
      cardBg: "#4a1530",
      cardBorder: "#8a2d5c",
      textOnPrimary: "#ffffff",
    },
    effect: "hearts",
    banner: "💐 Ofertas especiais para o Dia das Mães",
  },
  {
    id: "dia-dos-pais",
    label: "Dia dos Pais",
    window: { startMonth: 8, startDay: 1, endMonth: 8, endDay: 11 },
    colors: {
      bgGradientFrom: "#0d1b2a",
      bgGradientTo: "#1b3a5c",
      primary: "#3d7dca",
      primaryHover: "#2e67ad",
      accent: "#c9a227",
      cardBg: "#12263d",
      cardBorder: "#2a5588",
      textOnPrimary: "#ffffff",
    },
    effect: "none",
    banner: "👔 Ofertas para o Dia dos Pais",
  },
  {
    id: "dia-das-criancas",
    label: "Dia das Crianças",
    window: { startMonth: 10, startDay: 1, endMonth: 10, endDay: 12 },
    colors: {
      bgGradientFrom: "#1a2a4a",
      bgGradientTo: "#2f4d8a",
      primary: "#ff8c1a",
      primaryHover: "#e67a0f",
      accent: "#2ec4b6",
      cardBg: "#203664",
      cardBorder: "#3f63a8",
      textOnPrimary: "#ffffff",
    },
    effect: "confetti",
    banner: "🧸 Ofertas do Dia das Crianças",
  },
  {
    id: "black-friday",
    label: "Black Friday",
    window: { startMonth: 11, startDay: 20, endMonth: 11, endDay: 30 },
    colors: {
      bgGradientFrom: "#000000",
      bgGradientTo: "#1a1a1a",
      primary: "#ff2d2d",
      primaryHover: "#e01f1f",
      accent: "#ffcc00",
      cardBg: "#141414",
      cardBorder: "#3a3a3a",
      textOnPrimary: "#ffffff",
    },
    effect: "sparks",
    banner: "🖤 BLACK FRIDAY — os menores preços do ano",
  },
  {
    id: "default",
    label: "Padrão",
    window: null,
    colors: {
      bgGradientFrom: "#0f1729",
      bgGradientTo: "#1e2a4a",
      primary: "#2563eb",
      primaryHover: "#1d4ed8",
      accent: "#f59e0b",
      cardBg: "#17213c",
      cardBorder: "#2a3a63",
      textOnPrimary: "#ffffff",
    },
    effect: "none",
    banner: "🔥 As melhores ofertas de eletrônicos, todo dia",
  },
];

function isDateInWindow(month: number, day: number, w: ThemeWindow): boolean {
  const toNum = (m: number, d: number) => m * 100 + d;
  const target = toNum(month, day);
  const start = toNum(w.startMonth, w.startDay);
  const end = toNum(w.endMonth, w.endDay);

  if (start <= end) {
    return target >= start && target <= end;
  }
  // janela cruza o fim do ano (ex: 27/dez a 02/jan)
  return target >= start || target <= end;
}

/**
 * Retorna o tema sazonal ativo para a data informada (padrão: agora).
 * Se mais de um tema bater na mesma data, o primeiro da lista (não-default) vence.
 */
export function getActiveTheme(date: Date = new Date()): SeasonalTheme {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const match = THEMES.find((t) => t.window && isDateInWindow(month, day, t.window));
  return match ?? THEMES.find((t) => t.id === "default")!;
}

export function getThemeById(id: ThemeId): SeasonalTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === "default")!;
}
