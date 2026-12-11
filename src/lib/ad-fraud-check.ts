// Verificador de link/anúncio de terceiro, usado pela ferramenta "Verificar
// anúncio" da área VIP — a pedido do usuário (2026-12-11): assinante VIP
// cola um link de um anúncio que viu em algum lugar (WhatsApp, Instagram,
// site desconhecido...) e o sistema tenta dizer, na hora, se tem sinal de
// golpe, se o preço bate e se o link parece de verdade levar a um produto
// real.
//
// IMPORTANTE — isso é uma checagem automática por heurística, não uma
// garantia. Não existe forma 100% confiável de provar que um site é golpe
// só analisando a URL e a página de fora, sem acesso a bases de dados
// pagas de reputação de domínio. Por isso o resultado nunca é apresentado
// como certeza ("isso é golpe"/"isso é seguro"), só como sinais de alerta
// encontrados ou não — e todo mundo que usa a ferramenta vê esse aviso.
// Cada verificação fica salva (ver addAdCheck em lib/vip.ts) pra o usuário
// poder revisar/corrigir manualmente depois, como ele pediu.

export type AdCheckVerdict = "confiavel" | "atencao" | "alto_risco";

export interface AdCheckResult {
  verdict: AdCheckVerdict;
  signals: string[];
  checkedDomain: string | null;
  finalUrl: string | null;
  fetchOk: boolean;
  pageTitle: string | null;
  detectedPriceText: string | null;
}

// Domínios de marketplace que o próprio Clickbaixo já reconhece como
// parceiros oficiais (mesma lista de getPartnerName, só que aqui é usada
// pro lado oposto: SE o link já é um desses domínios, não tem por que
// desconfiar dele por "imitar uma marca" — ele É a marca).
const OFFICIAL_MARKETPLACE_DOMAINS = [
  "amazon.com.br",
  "amazon.com",
  "mercadolivre.com.br",
  "mercadolibre.com",
  "meli.la",
  "aliexpress.com",
  "magazinevoce.com.br",
  "magazineluiza.com.br",
  "magazineluiza.onelink.me",
  "shopee.com.br",
  "s.shopee.com.br",
  "americanas.com.br",
  "casasbahia.com.br",
  "pontofrio.com.br",
  "extra.com.br",
  "submarino.com.br",
  "kabum.com.br",
  "shein.com",
  "shein.com.br",
] as const;

// Nomes de marca que golpistas costumam usar em domínio falso (ex.:
// "amazon-promocoes.shop", "magalu-brindes.xyz") — se aparecer uma dessas
// palavras no domínio e o domínio não for um dos oficiais acima, é sinal
// forte de phishing/golpe se passando por loja conhecida.
const BRAND_KEYWORDS = [
  "amazon",
  "mercadolivre",
  "mercadolibre",
  "magalu",
  "magazineluiza",
  "aliexpress",
  "shopee",
  "americanas",
  "casasbahia",
  "submarino",
  "kabum",
  "shein",
  "pontofrio",
];

// TLDs muito baratos/anônimos de registrar, favoritos de golpe de link
// curto com prazo de vida curto (o domínio "queima" e troca toda hora).
// Não é prova nenhuma por si só (sites legítimos também usam alguns
// desses) — só soma como 1 sinal a mais quando combinado com outros.
const SUSPICIOUS_TLDS = [
  ".xyz", ".top", ".click", ".shop", ".online", ".site", ".info",
  ".tk", ".cf", ".gq", ".ml", ".buzz", ".rest", ".cam", ".live", ".icu",
];

const FETCH_TIMEOUT_MS = 7000;
const MAX_HTML_BYTES = 400_000; // só precisa do <head> e de um pedaço do body

function normalizeDomain(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, "");
}

function isOfficialDomain(domain: string): boolean {
  return OFFICIAL_MARKETPLACE_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`));
}

function brandKeywordInDomain(domain: string): string | null {
  const withoutDots = domain.replace(/[.-]/g, "");
  for (const brand of BRAND_KEYWORDS) {
    if (withoutDots.includes(brand)) return brand;
  }
  return null;
}

function hasSuspiciousTld(domain: string): boolean {
  return SUSPICIOUS_TLDS.some((tld) => domain.endsWith(tld));
}

// Extrai um preço em R$ do HTML (meta og:price, product:price:amount, ou
// o primeiro "R$ 1.234,56" que aparecer no texto) — best effort, serve só
// pra comparar contra o preço que a pessoa disse ter visto.
function extractPriceFromHtml(html: string): string | null {
  const metaMatch = html.match(
    /<meta[^>]+(?:property|name)=["'](?:product:price:amount|og:price:amount)["'][^>]+content=["']([\d.,]+)["']/i
  );
  if (metaMatch) return metaMatch[1];

  const textMatch = html.match(/R\$\s?\d{1,3}(?:\.\d{3})*,\d{2}/);
  if (textMatch) return textMatch[0];

  return null;
}

function parseBrlToNumber(text: string): number | null {
  const digits = text.replace(/[^\d,.-]/g, "");
  // formato brasileiro: ponto é milhar, vírgula é decimal
  const normalized = digits.replace(/\./g, "").replace(",", ".");
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/**
 * Roda a checagem completa de um link de anúncio de terceiro. Nunca
 * lança — qualquer falha de rede vira só mais um sinal, não uma exceção
 * pro chamador tratar.
 */
export async function checkAdLink(
  rawUrl: string,
  precoInformado?: string
): Promise<AdCheckResult> {
  const signals: string[] = [];

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return {
      verdict: "alto_risco",
      signals: ["O link informado não é uma URL válida."],
      checkedDomain: null,
      finalUrl: null,
      fetchOk: false,
      pageTitle: null,
      detectedPriceText: null,
    };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return {
      verdict: "alto_risco",
      signals: ["Link com protocolo não usual (nem http nem https) — não foi analisado."],
      checkedDomain: null,
      finalUrl: null,
      fetchOk: false,
      pageTitle: null,
      detectedPriceText: null,
    };
  }

  const domain = normalizeDomain(url.hostname);
  const official = isOfficialDomain(domain);

  if (official) {
    signals.push(`O domínio (${domain}) é de uma loja parceira oficial reconhecida pelo Clickbaixo.`);
  } else {
    const brand = brandKeywordInDomain(domain);
    if (brand) {
      signals.push(
        `ALERTA: o domínio "${domain}" usa o nome "${brand}" mas NÃO é o site oficial dessa marca — clássico sinal de phishing/golpe se passando por loja conhecida.`
      );
    }
    if (hasSuspiciousTld(domain)) {
      signals.push(
        `O domínio termina em uma extensão (${domain.slice(domain.lastIndexOf("."))}) comum em sites criados pra durar pouco tempo, muito usada em golpe.`
      );
    }
  }

  // Tenta acessar a página de verdade — pega a URL final depois de
  // redirecionamentos (links de golpe costumam esconder o destino real
  // atrás de vários redirects/encurtadores) e o conteúdo pra procurar
  // preço e checar se a página existe mesmo.
  let fetchOk = false;
  let finalUrl: string | null = null;
  let pageTitle: string | null = null;
  let detectedPriceText: string | null = null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    const res = await fetch(url.toString(), {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ClickbaixoVerificaAnuncio/1.0; +https://clickbaixo.com.br)",
      },
    });
    clearTimeout(timeout);

    finalUrl = res.url || url.toString();
    const finalDomain = normalizeDomain(new URL(finalUrl).hostname);
    if (finalDomain !== domain) {
      signals.push(`O link redirecionou de "${domain}" pra um domínio diferente: "${finalDomain}".`);
    }

    if (!res.ok) {
      signals.push(`A página respondeu com erro (status ${res.status}) — pode estar fora do ar ou ter sido removida.`);
    } else {
      fetchOk = true;
      const reader = res.body?.getReader();
      let html = "";
      if (reader) {
        let received = 0;
        const decoder = new TextDecoder();
        while (received < MAX_HTML_BYTES) {
          const { done, value } = await reader.read();
          if (done) break;
          html += decoder.decode(value, { stream: true });
          received += value.byteLength;
        }
        reader.cancel().catch(() => {});
      } else {
        html = await res.text();
      }

      const titleMatch = html.match(/<title[^>]*>([^<]{1,200})<\/title>/i);
      pageTitle = titleMatch ? titleMatch[1].trim() : null;
      detectedPriceText = extractPriceFromHtml(html);

      if (precoInformado && detectedPriceText) {
        const informadoNum = parseBrlToNumber(precoInformado);
        const detectadoNum = parseBrlToNumber(detectedPriceText);
        if (informadoNum !== null && detectadoNum !== null && informadoNum > 0) {
          const diff = Math.abs(detectadoNum - informadoNum) / informadoNum;
          if (diff > 0.25) {
            signals.push(
              `O preço informado (${precoInformado}) é bem diferente do preço encontrado na página agora (${detectedPriceText}) — pode ser isca de preço ("preço mudou depois que clicou").`
            );
          }
        }
      }
    }
  } catch {
    signals.push(
      "Não consegui acessar esse link pra conferir (fora do ar, bloqueado, ou demorou demais pra responder)."
    );
  }

  // Veredito: combina os sinais encontrados. Deliberadamente conservador —
  // na dúvida, sobe o nível de atenção em vez de dar "confiável" fácil.
  const hasBrandSpoofSignal = signals.some((s) => s.startsWith("ALERTA:"));
  const hasRedirectSignal = signals.some((s) => s.includes("redirecionou"));
  const hasPriceMismatch = signals.some((s) => s.includes("isca de preço"));

  let verdict: AdCheckVerdict;
  if (hasBrandSpoofSignal) {
    verdict = "alto_risco";
  } else if (official && fetchOk) {
    verdict = "confiavel";
  } else if (!fetchOk || hasRedirectSignal || hasPriceMismatch || hasSuspiciousTld(domain)) {
    verdict = "atencao";
  } else {
    verdict = "confiavel";
    signals.push("Nenhum sinal óbvio de golpe encontrado — mesmo assim, desconfie de preço bom demais e nunca pague fora do site oficial.");
  }

  return { verdict, signals, checkedDomain: domain, finalUrl, fetchOk, pageTitle, detectedPriceText };
}
