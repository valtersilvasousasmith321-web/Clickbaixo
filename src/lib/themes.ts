// Motor de temas sazonais do Clickbaixo.
// Cada tema define uma janela de datas (mês/dia, sem ano) e as variáveis
// visuais que o site troca automaticamente. Fora de qualquer janela,
// cai no tema "default".
//
// Regra de contraste: "primary" é sempre usado como fundo sólido com texto
// branco em cima (botões, chip ativo) e "accent" é sempre usado como cor de
// texto em cima do fundo branco da página (preço, selos, ícones de destaque)
// — por isso os dois precisam ser escuros o bastante pra ter contraste
// mínimo de leitura (~4.5:1) nos dois casos. Ao trocar essas cores, confira
// o contraste antes de assumir que "ficou bonito" também ficou legível.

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
  | "black-friday"
  | "11-11"
  | "12-12";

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
    // Fica ANTES do Natal na lista de propósito: a janela dele (5 a 12/dez)
    // cai dentro da janela do Natal (1 a 26/dez), e o primeiro tema que bate
    // na data vence (ver getActiveTheme). Assim o 12.12 "ganha" só nesses
    // dias e depois o Natal volta a valer normalmente até o dia 26.
    id: "12-12",
    label: "Megaoferta 12.12",
    window: { startMonth: 12, startDay: 5, endMonth: 12, endDay: 12 },
    colors: {
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#f5f0fc",
      primary: "#7b2ff7",
      primaryHover: "#631fd1",
      accent: "#c2447a",
      cardBg: "#ffffff",
      cardBorder: "#ece0fa",
      textOnPrimary: "#ffffff",
    },
    effect: "confetti",
    banner: "Megaoferta 12.12 — só até acabar o dia!",
  },
  {
    id: "natal",
    label: "Natal",
    window: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 26 },
    // Fundo de base é branco (como o resto do site) com uma pontinha de
    // verde bem pálida — vermelho e dourado entram como cor sólida em
    // botões/selos/preços, nunca diluídos no degradê de fundo (foi isso
    // que sujou a tela antes).
    colors: {
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#eef7f0",
      primary: "#c23b3b",
      primaryHover: "#a62f2f",
      accent: "#976e09",
      cardBg: "#ffffff",
      cardBorder: "#dce9df",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#f3f0fb",
      primary: "#8a6a16",
      primaryHover: "#6e5512",
      accent: "#8956e7",
      cardBg: "#ffffff",
      cardBorder: "#e4ddf5",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#eef5fb",
      // laranja um pouco mais escuro que antes — o tom original ficava
      // abaixo do contraste mínimo com texto branco nos botões
      primary: "#b8550c",
      primaryHover: "#99480a",
      accent: "#93700d",
      cardBg: "#ffffff",
      cardBorder: "#dce9f5",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#fbf0f8",
      // rosa um pouco mais escuro — mesmo motivo: o original ficava claro
      // demais pra texto branco em cima
      primary: "#bf3870",
      primaryHover: "#9e2d5c",
      accent: "#93700d",
      cardBg: "#ffffff",
      cardBorder: "#f1def0",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#f5f0fc",
      primary: "#7c3aed",
      primaryHover: "#6d28d9",
      accent: "#b45309",
      cardBg: "#ffffff",
      cardBorder: "#e9defa",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#f3f8f1",
      primary: "#8a5a3c",
      primaryHover: "#744a30",
      accent: "#996d15",
      cardBg: "#ffffff",
      cardBorder: "#e3edda",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#fdf1f6",
      primary: "#bf3d6d",
      primaryHover: "#9e3259",
      accent: "#c2447a",
      cardBg: "#ffffff",
      cardBorder: "#f6dee8",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#fdf1f3",
      primary: "#c81e3a",
      primaryHover: "#a9162f",
      accent: "#d13d63",
      cardBg: "#ffffff",
      cardBorder: "#f8dde1",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#eff5fb",
      primary: "#2e67ad",
      primaryHover: "#255686",
      accent: "#8e7208",
      cardBg: "#ffffff",
      cardBorder: "#dce7f2",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#eef3fb",
      // mostarda mais escura — mesmo ajuste de contraste dos outros temas
      primary: "#8f6a08",
      primaryHover: "#745606",
      accent: "#1e8637",
      cardBg: "#ffffff",
      cardBorder: "#dce6f5",
      textOnPrimary: "#ffffff",
    },
    effect: "sparks",
    banner: "Semana do Brasil — ofertas especiais",
  },
  {
    id: "dia-das-criancas",
    label: "Dia das Crianças",
    window: { startMonth: 10, startDay: 1, endMonth: 10, endDay: 12 },
    colors: {
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#eef3fb",
      // Laranja um pouco mais escuro que a versão anterior (#e67a0f) — aquele
      // tom não passava no contraste mínimo com texto branco (botões, chip
      // ativo), ficando difícil de ler. Esse aqui mantém o clima laranja
      // sem perder a legibilidade.
      primary: "#b85a0a",
      primaryHover: "#9a4a08",
      accent: "#1a8378",
      cardBg: "#ffffff",
      cardBorder: "#dde8f5",
      textOnPrimary: "#ffffff",
    },
    effect: "confetti",
    banner: "Ofertas do Dia das Crianças",
  },
  {
    id: "11-11",
    label: "Dia do Solteiro 11.11",
    window: { startMonth: 11, startDay: 5, endMonth: 11, endDay: 11 },
    colors: {
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#fdf0f6",
      primary: "#c91e6b",
      primaryHover: "#a01857",
      accent: "#7c3aed",
      cardBg: "#ffffff",
      cardBorder: "#f7dced",
      textOnPrimary: "#ffffff",
    },
    effect: "sparks",
    banner: "Dia do Solteiro 11.11 — ofertas exclusivas",
  },
  {
    id: "black-friday",
    label: "Black Friday",
    window: { startMonth: 11, startDay: 20, endMonth: 11, endDay: 30 },
    colors: {
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#f2f2f2",
      primary: "#000000",
      primaryHover: "#1a1a1a",
      accent: "#907108",
      cardBg: "#ffffff",
      cardBorder: "#dedede",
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
      bgGradientFrom: "#ffffff",
      bgGradientTo: "#f4f6fb",
      primary: "#2563eb",
      primaryHover: "#1d4ed8",
      accent: "#a86509",
      cardBg: "#ffffff",
      cardBorder: "#e2e6f0",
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
