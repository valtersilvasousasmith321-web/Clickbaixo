import LegalLayout from "@/components/LegalLayout";
import { SITE_INFO } from "@/lib/site-info";

export const metadata = {
  title: `Termos de Uso — ${SITE_INFO.siteName}`,
};

export default function TermosDeUso() {
  return (
    <LegalLayout title="Termos de Uso" updatedAt="dezembro de 2026">
      <p>
        O {SITE_INFO.siteName} é operado por {SITE_INFO.legalName} ({SITE_INFO.tradeName}),
        CNPJ {SITE_INFO.cnpj}. Ao acessar e usar este site, você concorda com os termos
        descritos abaixo.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">1. Natureza do site</h2>
      <p>
        O {SITE_INFO.siteName} é um site de curadoria de ofertas de produtos vendidos na
        Amazon Brasil. Não vendemos, armazenamos ou enviamos nenhum produto diretamente —
        toda compra é feita no site da Amazon, sob as condições comerciais, de entrega e
        de garantia da própria Amazon.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">2. Preços e disponibilidade</h2>
      <p>
        Os preços e descontos exibidos aqui são coletados manualmente e podem ter mudado
        no site da Amazon no momento em que você clicar no link — a Amazon altera preços e
        estoque com frequência, inclusive várias vezes ao dia. Sempre confira o preço
        final na página do produto antes de concluir a compra.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">3. Programa de Associados Amazon</h2>
      <p>{SITE_INFO.amazonDisclosure}</p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">4. Isenção de responsabilidade</h2>
      <p>
        O {SITE_INFO.siteName} não se responsabiliza por problemas de entrega, qualidade do
        produto, cobrança, reembolso ou qualquer outra questão relacionada à transação de
        compra — essas questões devem ser tratadas diretamente com a Amazon e/ou com o
        vendedor responsável pelo item.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">5. Alterações</h2>
      <p>
        Estes termos podem ser atualizados a qualquer momento, sem aviso prévio. O uso
        contínuo do site após uma alteração implica concordância com os novos termos.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">6. Contato</h2>
      <p>
        Dúvidas sobre estes termos podem ser enviadas para{" "}
        <a href={`mailto:${SITE_INFO.email}`} className="text-accent hover:underline">
          {SITE_INFO.email}
        </a>
        .
      </p>
    </LegalLayout>
  );
}
