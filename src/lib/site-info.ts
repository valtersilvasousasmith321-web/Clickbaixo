// Dados da empresa responsável pelo Clickbaixo — usados no rodapé e nas
// páginas legais (Política de Privacidade, Termos de Uso, Acessibilidade).

export const SITE_INFO = {
  siteName: "Clickbaixo",
  legalName: "Gen Tech Amazonia LTDA",
  tradeName: "V.S.S",
  cnpj: "59.207.473/0001-07",
  email: "contato@clickbaixo.com.br", // ajuste para o e-mail real, se houver
  whatsappNumber: "5595984308025", // formato internacional, sem espaços/símbolos
  amazonDisclosure:
    "O Clickbaixo é um site participante do Programa de Associados da Amazon, " +
    "um programa de publicidade de afiliados projetado para fornecer um meio " +
    "para sites ganharem taxas de publicidade ao anunciar e linkar para " +
    "amazon.com.br. Como Associado Amazon, o Clickbaixo recebe uma comissão " +
    "sobre compras qualificadas feitas através dos links de produtos deste " +
    "site, sem nenhum custo adicional para você.",
  // Mesma lógica do disclosure da Amazon acima, mas pro Mercado Livre —
  // adicionado quando passamos a divulgar produtos de afiliado de lá
  // também, misturados na mesma grade de ofertas.
  mercadoLivreDisclosure:
    "O Clickbaixo também participa do Programa de Afiliados e Criadores do " +
    "Mercado Livre. Como afiliado, o Clickbaixo recebe uma comissão sobre " +
    "compras qualificadas feitas através dos links de produtos do Mercado " +
    "Livre deste site, sem nenhum custo adicional para você.",
  // Mesma lógica dos disclosures acima, agora pro Programa de Afiliados da
  // AliExpress — adicionado quando passamos a divulgar produtos de
  // afiliado de lá também.
  aliExpressDisclosure:
    "O Clickbaixo também participa do Programa de Afiliados da AliExpress. " +
    "Como afiliado, o Clickbaixo recebe uma comissão sobre compras " +
    "qualificadas feitas através dos links de produtos da AliExpress deste " +
    "site, sem nenhum custo adicional para você.",
  // Mesma lógica dos disclosures acima, agora pro Influenciador Magalu
  // (programa de afiliados do Magazine Luiza, antigo Magazine Você).
  magaluDisclosure:
    "O Clickbaixo também participa do programa Influenciador Magalu, do " +
    "Magazine Luiza. Como afiliado, o Clickbaixo recebe uma comissão sobre " +
    "compras qualificadas feitas através dos links de produtos do Magalu " +
    "deste site, sem nenhum custo adicional para você.",
  // Mesma lógica dos disclosures acima, agora pro Programa de Afiliados da
  // Shopee — adicionado quando passamos a divulgar produtos de afiliado de
  // lá também (afiliação aprovada em 2026-12).
  shopeeDisclosure:
    "O Clickbaixo também participa do Programa de Afiliados da Shopee. " +
    "Como afiliado, o Clickbaixo recebe uma comissão sobre compras " +
    "qualificadas feitas através dos links de produtos da Shopee deste " +
    "site, sem nenhum custo adicional para você.",
  // Link de indicação do "Indique e Ganhe" do Mercado Pago (maquininha Point
  // Pro 3), gerado no app do Mercado Pago. Se trocar a maquininha divulgada
  // ou o link expirar/mudar, é só atualizar essa linha.
  mercadoPagoIndiqueGanheUrl: "https://mpago.li/1aiG8uX",
  // Segundo link de indicação do Mercado Pago, pra quem ainda não tem conta:
  // baixar o app e ganhar R$20 de desconto no primeiro pagamento. Oferta e
  // link têm validade (hoje: 7 dias, pagamento mínimo R$50) — conferir/trocar
  // esse link quando expirar.
  mercadoPagoContaNovaUrl: "https://mpago.li/2yDoBQo",
  // Terceiro link de indicação do Mercado Pago: Link de Pagamento (venda
  // por WhatsApp/redes sociais), com 40% de desconto. Oferta e link têm
  // validade — conferir/trocar quando expirar.
  mercadoPagoLinkPagamentoUrl: "https://mpago.la/2pPqTaq",
};
