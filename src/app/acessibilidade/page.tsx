import LegalLayout from "@/components/LegalLayout";
import { SITE_INFO } from "@/lib/site-info";

export const metadata = {
  title: `Acessibilidade — ${SITE_INFO.siteName}`,
};

export default function Acessibilidade() {
  return (
    <LegalLayout title="Acessibilidade" updatedAt="dezembro de 2026">
      <p>
        O {SITE_INFO.siteName} busca ser utilizável pelo maior número possível de pessoas,
        incluindo pessoas com deficiência visual, motora ou cognitiva.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">O que já fazemos</h2>
      <p>
        Usamos marcação semântica (cabeçalhos, links e botões reais), textos alternativos
        nas imagens de produto, contraste de cores pensado para boa legibilidade sobre
        fundo escuro, e um layout que se adapta a telas de celular, tablet e computador.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">Compatibilidade</h2>
      <p>
        O site é construído com tecnologia web padrão (HTML, CSS e JavaScript) e é
        compatível com os principais leitores de tela e navegadores atualizados.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">Encontrou uma barreira?</h2>
      <p>
        Se você encontrar algum problema de acessibilidade ao navegar pelo{" "}
        {SITE_INFO.siteName}, entre em contato pelo e-mail{" "}
        <a href={`mailto:${SITE_INFO.email}`} className="text-accent hover:underline">
          {SITE_INFO.email}
        </a>{" "}
        descrevendo o que encontrou — vamos avaliar e corrigir assim que possível.
      </p>
    </LegalLayout>
  );
}
