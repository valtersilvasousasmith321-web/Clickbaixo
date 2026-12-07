// Antes só vendíamos afiliado da Amazon, então o texto do card/página de
// oferta ("Ver oferta na Amazon", "à vista ou em parcelas · Amazon") era
// fixo. Agora que também cadastramos afiliados do Mercado Livre e da
// AliExpress (e podem entrar outros parceiros no futuro), esse texto
// precisa refletir de verdade o site de destino do link — senão um
// produto de outro parceiro aparece com a cara de Amazon, o que é falso e
// pode confundir quem clica.
//
// Detecta o nome do parceiro pelo domínio do link de afiliado. Produto
// próprio e marketplace não passam por aqui (já têm seu próprio texto),
// então qualquer link novo que a gente venha a aceitar só precisa entrar
// nessa lista pra já sair com o nome certo em vez de cair no genérico.
export function getPartnerName(affiliateUrl: string): string {
  try {
    const hostname = new URL(affiliateUrl).hostname.replace(/^www\./, "");
    if (hostname.endsWith("amazon.com.br") || hostname.endsWith("amazon.com")) {
      return "Amazon";
    }
    // mercadolivre.com.br/mercadolibre.com é o link direto de produto;
    // meli.la é o link curto oficial de afiliado (o que o botão
    // "Compartilhar" do próprio app/site do Mercado Livre gera) — os dois
    // precisam contar como Mercado Livre.
    if (
      hostname.endsWith("mercadolivre.com.br") ||
      hostname.endsWith("mercadolibre.com") ||
      hostname === "meli.la" ||
      hostname.endsWith(".meli.la")
    ) {
      return "Mercado Livre";
    }
    // Cobre tanto o link curto de rastreamento (s.click.aliexpress.com)
    // quanto um link direto de produto (aliexpress.com / pt.aliexpress.com).
    if (hostname.endsWith("aliexpress.com")) {
      return "AliExpress";
    }
    // Link de afiliado do Influenciador Magalu (antigo Magazine Você):
    // formato magazinevoce.com.br/<nome-da-loja-do-afiliado> (o comum), ou
    // o deep link magazineluiza.onelink.me (usado em alguns links curtos
    // gerados pelo app/painel do Influenciador Magalu).
    if (hostname.endsWith("magazinevoce.com.br") || hostname.endsWith("magazineluiza.onelink.me")) {
      return "Magalu";
    }
    // Shopee ainda não é parceiro ativo (afiliação em análise), mas a
    // detecção já cobre o domínio pra não precisar mexer aqui de novo
    // quando aprovar.
    if (hostname.endsWith("shopee.com.br") || hostname === "s.shopee.com.br") {
      return "Shopee";
    }
    return "loja parceira";
  } catch {
    return "loja parceira";
  }
}

// Mesma detecção, mas já com a preposição certa em português ("na Amazon",
// "no Mercado Livre", "na AliExpress", "na loja parceira") — útil em frases
// como "Ver oferta {preposição}", onde colar só o nome ficaria
// gramaticalmente errado pra parceiros de gênero masculino.
export function getPartnerNameWithPreposition(affiliateUrl: string): string {
  const name = getPartnerName(affiliateUrl);
  if (name === "Mercado Livre") return "no Mercado Livre";
  if (name === "Magalu") return "no Magalu";
  return `na ${name}`;
}
