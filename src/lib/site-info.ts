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
  // Link do "Indique e Ganhe" / "Convide e Ganhe" do Mercado Pago (maquininha
  // Point ou cartão de crédito Mercado Pago). TROCAR pelo link de indicação
  // real, gerado no app do Mercado Pago em "Indique e Ganhe" > "Outros
  // produtos". Enquanto for esse valor de exemplo, o banner não aparece no site.
  mercadoPagoIndiqueGanheUrl: "",
};
