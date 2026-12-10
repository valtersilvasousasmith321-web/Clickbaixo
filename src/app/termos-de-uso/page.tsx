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
        O {SITE_INFO.siteName} é, principalmente, um site de curadoria de ofertas de
        produtos vendidos em lojas parceiras como Amazon Brasil, Mercado Livre,
        AliExpress e Magalu. Nessas
        ofertas afiliadas, não vendemos, armazenamos ou enviamos nenhum produto
        diretamente — toda compra é feita no site do parceiro correspondente, sob as
        condições comerciais, de entrega e de garantia dele. Cada card de oferta indica
        claramente qual é o parceiro de destino.
      </p>
      <p>
        Além disso, o {SITE_INFO.siteName} também pode vender produtos próprios
        diretamente (combinados via WhatsApp) e operar um marketplace de vendedores
        terceiros verificados, com pagamento via Pix e entrega combinada com o vendedor —
        nesses dois casos, a relação de compra é com o {SITE_INFO.siteName} e/ou o
        vendedor terceiro, não com a Amazon, o Mercado Livre, a AliExpress ou o Magalu.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">2. Preços e disponibilidade</h2>
      <p>
        Nas ofertas afiliadas, os preços e descontos exibidos aqui são coletados
        manualmente e podem ter mudado no site do parceiro (Amazon, Mercado Livre,
        AliExpress ou Magalu) no
        momento em que você clicar no link — essas lojas alteram preços e estoque com
        frequência, inclusive várias vezes ao dia. Sempre confira o preço final na página
        do produto antes de concluir a compra.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">3. Programas de afiliados</h2>
      <p>{SITE_INFO.amazonDisclosure}</p>
      <p>{SITE_INFO.mercadoLivreDisclosure}</p>
      <p>{SITE_INFO.aliExpressDisclosure}</p>
      <p>{SITE_INFO.magaluDisclosure}</p>
      <p>{SITE_INFO.shopeeDisclosure}</p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">4. Assinatura VIP</h2>
      <p>
        A assinatura VIP é um plano pago, cobrado via Pix, que dá acesso a uma área
        exclusiva com ofertas em destaque sem anúncio no meio, alerta de promoção
        relâmpago, busca personalizada e programa de indicação. A cobrança é recorrente;
        caso o pagamento de um ciclo não seja identificado, o acesso à área VIP fica
        suspenso (status &quot;atrasado&quot;/&quot;cancelado&quot;) até a regularização. O cancelamento pode
        ser solicitado a qualquer momento pelo WhatsApp de suporte — não há fidelidade
        nem multa de cancelamento.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">5. Isenção de responsabilidade</h2>
      <p>
        Nas ofertas afiliadas, o {SITE_INFO.siteName} não se responsabiliza por problemas
        de entrega, qualidade do produto, cobrança, reembolso ou qualquer outra questão
        relacionada à transação de compra — essas questões devem ser tratadas diretamente
        com a Amazon, o Mercado Livre, a AliExpress, o Magalu e/ou o vendedor responsável pelo item
        em cada plataforma. No marketplace de vendedores terceiros do próprio{" "}
        {SITE_INFO.siteName}, o pagamento via Pix fica retido até a confirmação da
        entrega, mas questões de qualidade do produto em si permanecem de
        responsabilidade do vendedor terceiro.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">6. Alterações</h2>
      <p>
        Estes termos podem ser atualizados a qualquer momento, sem aviso prévio. O uso
        contínuo do site após uma alteração implica concordância com os novos termos.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">7. Contato</h2>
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
