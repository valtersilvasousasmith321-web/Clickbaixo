import LegalLayout from "@/components/LegalLayout";
import { SITE_INFO } from "@/lib/site-info";

export const metadata = {
  title: `Política de Privacidade — ${SITE_INFO.siteName}`,
};

export default function PoliticaDePrivacidade() {
  return (
    <LegalLayout title="Política de Privacidade" updatedAt="dezembro de 2026">
      <p>
        Esta Política de Privacidade descreve como o {SITE_INFO.siteName}, operado por{" "}
        {SITE_INFO.legalName} ({SITE_INFO.tradeName}), CNPJ {SITE_INFO.cnpj}, trata as
        informações dos visitantes deste site.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">1. Quais dados coletamos</h2>
      <p>
        O {SITE_INFO.siteName} é um site de curadoria de ofertas. Não exigimos cadastro,
        login ou pagamento para navegar e acessar os links de produtos. Dados técnicos
        básicos de navegação (como tipo de navegador e páginas visitadas) podem ser
        coletados automaticamente por ferramentas de análise de tráfego, com a finalidade
        exclusiva de entender o uso do site e melhorá-lo.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">2. Cookies</h2>
      <p>
        Este site pode usar cookies próprios ou de terceiros (incluindo de parceiros como
        Amazon, Mercado Livre, AliExpress e Magalu, via nossos links de afiliado) para fins de funcionamento
        básico e para que esses parceiros reconheçam compras originadas a partir deste
        site. Você pode desativar cookies nas configurações do seu navegador a qualquer
        momento.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">3. Links de afiliado</h2>
      <p>{SITE_INFO.amazonDisclosure}</p>
      <p>{SITE_INFO.mercadoLivreDisclosure}</p>
      <p>{SITE_INFO.aliExpressDisclosure}</p>
      <p>{SITE_INFO.magaluDisclosure}</p>
      <p>
        Ao clicar em um link de produto dessas ofertas, você é redirecionado para o site
        do parceiro correspondente (Amazon, Mercado Livre, AliExpress ou Magalu, conforme indicado
        na própria oferta), que possui sua própria política de privacidade, independente desta.
        Recomendamos a leitura da política de privacidade do parceiro antes de realizar
        qualquer compra.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">4. Segurança</h2>
      <p>
        O {SITE_INFO.siteName} é servido via conexão criptografada (HTTPS) e não solicita,
        processa nem armazena dados de pagamento, senhas ou informações financeiras dos
        visitantes. Nas ofertas afiliadas (Amazon, Mercado Livre, AliExpress e Magalu), toda transação de
        compra ocorre diretamente no site do parceiro. No marketplace de vendedores
        terceiros, o pagamento é processado via Pix pelo Mercado Pago, que também possui
        sua própria política de privacidade.
      </p>

      <h2 className="text-[#16181b] font-bold text-base mt-2">5. Contato</h2>
      <p>
        Dúvidas sobre esta política podem ser enviadas para{" "}
        <a href={`mailto:${SITE_INFO.email}`} className="text-accent hover:underline">
          {SITE_INFO.email}
        </a>
        .
      </p>
    </LegalLayout>
  );
}
