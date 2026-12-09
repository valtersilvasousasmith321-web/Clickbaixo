import type { Metadata, Viewport } from "next";
import { getActiveTheme } from "@/lib/themes";
import SeasonalEffect from "@/components/SeasonalEffect";
import WhatsAppButton from "@/components/WhatsAppButton";
import BackToTopButton from "@/components/BackToTopButton";
import NotificationOptIn from "@/components/NotificationOptIn";
import "./globals.css";

const SITE_URL = "https://clickbaixo.com.br";
const TITLE = "Clickbaixo — Ofertas de verdade";
const DESCRIPTION =
  "Ofertas de eletrônicos, celulares e eletrodomésticos com preços realmente baixos, direto da Amazon, do Mercado Livre, da AliExpress e do Magalu.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Clickbaixo",
  },
  description: DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
  },
  keywords: [
    "ofertas amazon",
    "promoções amazon brasil",
    "achadinhos",
    "eletrônicos em oferta",
    "celulares baratos",
    "eletrodomésticos em promoção",
  ],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Clickbaixo",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    // Verificação de propriedade do site pra rede de anúncios Monetag
    // (cadastro feito em 2026-12-09).
    monetag: "8aedcae7bed786f8b9987c47d7ba1dae",
  },
};

export function generateViewport(): Viewport {
  const theme = getActiveTheme();
  return {
    width: "device-width",
    initialScale: 1,
    themeColor: theme.colors.bgGradientFrom,
    // Sem isso, o modo escuro automático de vários navegadores Android
    // (Samsung Internet, MIUI, o "forced dark" do Chrome em aparelhos mais
    // simples) tenta adivinhar cores de site que não avisa seu esquema e
    // acaba invertendo/zerando o fundo e as cores da marca — é o que causa
    // a tela ficar preta e sem as cores do site em alguns celulares.
    colorScheme: "light",
  };
}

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
        <a href="#conteudo-principal" className="skip-link">
          Pular para o conteúdo
        </a>
        <SeasonalEffect effect={theme.effect} />
        {children}
        <WhatsAppButton />
        <BackToTopButton />
        <NotificationOptIn />
      </body>
    </html>
  );
}
