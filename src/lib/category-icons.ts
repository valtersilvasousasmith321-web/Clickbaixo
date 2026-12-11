import type { ComponentType } from "react";
import {
  TvIcon,
  MonitorIcon,
  SmartphoneIcon,
  NotebookIcon,
  PlugIcon,
  ApplianceIcon,
  RazorIcon,
  FlashlightIcon,
  SmartwatchIcon,
  BackpackIcon,
  GemIcon,
  SandalIcon,
  ShirtIcon,
  BedIcon,
  BookIcon,
  DumbbellIcon,
  BagIcon,
  PawIcon,
} from "@/components/icons";
import type { CategoryKey } from "@/lib/categories";

// Separado de categories.ts porque esse arquivo importa componentes (JSX),
// então precisa compilar como .tsx-friendly; mantém categories.ts livre de
// JSX pra poder ser importado em qualquer contexto (ex.: lib/offers.ts).
export const CATEGORY_ICONS: Record<CategoryKey, ComponentType<{ className?: string }>> = {
  tv: TvIcon,
  "monitor-projetor": MonitorIcon,
  celular: SmartphoneIcon,
  "celular-usado": SmartphoneIcon,
  notebook: NotebookIcon,
  "acessorios-pc": PlugIcon,
  eletrodomestico: ApplianceIcon,
  beleza: RazorIcon,
  "ferramentas-utilidades": FlashlightIcon,
  smartwatch: SmartwatchIcon,
  "bolsas-mochilas": BackpackIcon,
  "bijuterias-acessorios": GemIcon,
  calcados: SandalIcon,
  roupas: ShirtIcon,
  casa: BedIcon,
  livros: BookIcon,
  suplementos: DumbbellIcon,
  pet: PawIcon,
  outro: BagIcon,
};
