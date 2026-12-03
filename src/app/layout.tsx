import type { Metadata } from "next";
import { getActiveTheme } from "@/lib/themes";
import SeasonalEffect from "@/components/SeasonalEffect";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clickbaixo — Ofertas de verdade",
  description:
    "Ofertas de eletrônicos, celulares e eletrodomésticos com preços realmente baixos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const theme = getActiveTheme();
  const c = theme.colors;

  // Variáveis CSS do tema sazonal ativo, calculadas no servidor a cada request.
  const themeStyle = {
    "--theme-bg-from": c.bgGradientFrom,
    "--theme-bg-to": c.bgGradientTo,
    "--theme-primary": c.primary,
    "--theme-primary-hover": c.primaryHover,
    "--theme-accent": c.accent,
    "--theme-card-bg": c.cardBg,
    "--theme-card-border": c.cardBorder,
    "--theme-text-on-primary": c.textOnPrimary,
  } as React.CSSProperties;

  return (
    <html
      lang="pt-BR"
      className="h-full antialiased"
      style={themeStyle}
      data-theme={theme.id}
    >
      <body className="min-h-full flex flex-col">
        <SeasonalEffect effect={theme.effect} />
        {children}
      </body>
    </html>
  );
}
