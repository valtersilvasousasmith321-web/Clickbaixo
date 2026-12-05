import type { ComponentType } from "react";
import {
  TvIcon,
  SmartphoneIcon,
  NotebookIcon,
  ApplianceIcon,
  BedIcon,
  BagIcon,
} from "@/components/icons";
import type { CategoryKey } from "@/lib/categories";

// Separado de categories.ts porque esse arquivo importa componentes (JSX),
// então precisa compilar como .tsx-friendly; mantém categories.ts livre de
// JSX pra poder ser importado em qualquer contexto (ex.: lib/offers.ts).
export const CATEGORY_ICONS: Record<CategoryKey, ComponentType<{ className?: string }>> = {
  tv: TvIcon,
  celular: SmartphoneIcon,
  notebook: NotebookIcon,
  eletrodomestico: ApplianceIcon,
  casa: BedIcon,
  outro: BagIcon,
};
