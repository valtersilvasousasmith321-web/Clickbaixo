import type { Metadata } from "next";
import VitrineDisplay from "./VitrineDisplay";

// Página separada, sem header/footer/tracking do site — feita pra abrir
// numa Smart TV ou monitor num ponto físico (loja, parceiros) e ficar
// rodando sozinha, em tela cheia, trocando de publicidade a cada 20s.
// Não é uma "visita" normal do site (ninguém navegando), então não
// carrega o ViewTracker nem conta nas métricas.
export const metadata: Metadata = {
  title: "Vitrine — Clickbaixo",
  robots: { index: false, follow: false },
};

export default function VitrinePage() {
  return <VitrineDisplay />;
}
