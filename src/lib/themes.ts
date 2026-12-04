// Motor de temas sazonais do Clickbaixo.
// Cada tema define uma janela de datas (mês/dia, sem ano) e as variáveis
// visuais que o site troca automaticamente. Fora de qualquer janela,
// cai no tema "default".

export type ThemeId =
  | "default"
  | "natal"
  | "ano-novo"
  | "volta-as-aulas"
  | "carnaval"
  | "dia-do-consumidor"
  | "pascoa"
  | "dia-das-maes"
  | "dia-dos-namorados"
  | "dia-dos-pais"
  | "semana-do-brasil"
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
  window: ThemeWindow | null; // null = tema default (ou calculado via dynamicWindow)
  // Para datas móveis (Páscoa, Carnaval): calcula a janela a partir do ano.
  dynamicWindow?: (year: number) => ThemeWindow;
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
  effect: "natal" | "hearts" | "confetti" | "sparks" | "pascoa" | "none";
  banner: string; // texto curto de topo de página
}

// Calcula a data da Páscoa (domingo) para um ano, pelo algoritmo
// anônimo gregoriano — necessário porque Páscoa e Carnaval são móveis.
function computeEaster(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

// Janela de dias ao redor de uma data-base (Páscoa), com offsets em dias.
function windowAroundEaster(year: number, startOffsetDays: number, endOffsetDays: number): ThemeWindow {
  const easter = computeEaster(year);
  const base = new Date(year, easter.month - 1, easter.day);

  const start = new Date(base);
  start.setDate(start.getDate() + startOffsetDays);
  const end = new Date(base);
  end.setDate(end.getDate() + endOffsetDays);

  return {
    startMonth: start.getMonth() + 1,
    startDay: start.getDate(),
    endMonth: end.getMonth() + 1,
    endDay: end.getDate(),
  };
}

export const THEMES: SeasonalTheme[] = [
  {
    id: "natal",
    label: "Natal",
    window: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 26 },
    // Antes ia de verde pra verde (ficava só "clima verde" de fundo). Agora
    // o degradê de base já é verde-pra-vermelho na diagonal, e o CSS
    // acrescenta um brilho branco (geada) por cima só no tema de Natal —
    // assim o combo branco + vermelho + verde + dourado aparece inteiro,
    // não só nos detalhes.
    colors: {
      bgGradientFrom: "#0b2e1f",
      bgGradientTo: "#4a1018",
      primary: "#c23b3b",
      primaryHover: "#a62f2f",
      accent: "#e0b84b",
      cardBg: "#15291f",
      cardBorder: "#2f6b45",
      textOnPrimary: "#ffffff",
    },
    effect: "natal",
    banner: "Ofertas de Natal — aproveite antes que acabe!",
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
    banner: "Comece o ano com as melhores ofertas",
  },
  {
    id: "volta-as-aulas",
    label: "Volta às Aulas",
    window: { startMonth: 1, startDay: 3, endMonth: 2, endDay: 5 },
    colors: {
      bgGradientFrom: "#0c2340",
      bgGradientTo: "#174a7c",
      primary: "#ff7a1a",
      primaryHover: "#e8690f",
      accent: "#ffd23f",
      cardBg: "#102e4d",
      cardBorder: "#275c8e",
      textOnPrimary: "#ffffff",
    },
    effect: "sparks",
    banner: "Ofertas de Volta às Aulas",
  },
  {
    id: "carnaval",
    label: "Carnaval",
    window: { startMonth: 2, startDay: 10, endMonth: 2, endDay: 25 }, // fallback estático
    dynamicWindow: (year) => windowAroundEaster(year, -52, -44),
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
    banner: "Promoções de Carnaval",
  },
  {
    id: "dia-do-consumidor",
    label: "Dia do Consumidor",
    window: { startMonth: 3, startDay: 10, endMonth: 3, endDay: 15 },
    colors: {
      bgGradientFrom: "#1a0f2e",
      bgGradientTo: "#3a1f5c",
      primary: "#7c3aed",
      primaryHover: "#6d28d9",
      accent: "#facc15",
      cardBg: "#241242",
      cardBorder: "#4c2a7a",
      textOnPrimary: "#ffffff",
    },
    effect: "sparks",
    banner: "Dia do Consumidor — ofertas especiais",
  },
  {
    id: "pascoa",
    label: "Páscoa",
    window: { startMonth: 3, startDay: 22, endMonth: 4, endDay: 20 }, // fallback estático
    dynamicWindow: (year) => windowAroundEaster(year, -10, 0),
    colors: {
      bgGradientFrom: "#20321f",
      bgGradientTo: "#3f6b3a",
      primary: "#8a5a3c",
      primaryHover: "#744a30",
      accent: "#ffd166",
      cardBg: "#2a4327",
      cardBorder: "#4f7a49",
      textOnPrimary: "#ffffff",
    },
    effect: "pascoa",
    banner: "Ofertas de Páscoa",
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
    banner: "Ofertas especiais para o Dia das Mães",
  },
  {
    id: "dia-dos-namorados",
    label: "Dia dos Namorados",
    window: { startMonth: 6, startDay: 1, endMonth: 6, endDay: 12 },
    colors: {
      bgGradientFrom: "#2a0a12",
      bgGradientTo: "#5c1024",
      primary: "#c81e3a",
      primaryHover: "#a9162f",
      accent: "#ff8fab",
      cardBg: "#3a0f1d",
      cardBorder: "#7a1f3a",
      textOnPrimary: "#ffffff",
    },
    effect: "hearts",
    banner: "Ofertas para o Dia dos Namorados",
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
    effect: "sparks",
    banner: "Ofertas para o Dia dos Pais",
  },
  {
    id: "semana-do-brasil",
    label: "Semana do Brasil",
    window: { startMonth: 9, startDay: 1, endMonth: 9, endDay: 9 },
    colors: {
      bgGradientFrom: "#0a2e1a",
      bgGradientTo: "#123d7a",
      primary: "#ffcc29",
      primaryHover: "#e8b70f",
      accent: "#2ea043",
      cardBg: "#0f2b1e",
      cardBorder: "#1f6b45",
      textOnPrimary: "#0a1a0f",
    },
    effect: "sparks",
    banner: "Semana do Brasil — ofertas especiais",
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
    banner: "Ofertas do Dia das Crianças",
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
    banner: "BLACK FRIDAY — os menores preços do ano",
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
    banner: "As melhores ofertas de eletrônicos, todo dia",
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
  const year = date.getFullYear();

  const match = THEMES.find((t) => {
    const window = t.dynamicWindow ? t.dynamicWindow(year) : t.window;
    return window && isDateInWindow(month, day, window);
  });
  return match ?? THEMES.find((t) => t.id === "default")!;
}

export function getThemeById(id: ThemeId): SeasonalTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === "default")!;
}
