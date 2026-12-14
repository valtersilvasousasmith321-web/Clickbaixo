// Catálogo físico em PDF — a pedido do usuário (2026-12-11/12): uma peça
// "bem pensada, bem bonita, que nem revista" (tipo catálogo Natura/Avon),
// com capa, seções por categoria e um QR code em cada produto que leva
// direto pra página da oferta no site (mesma ideia do link que ele manda
// no WhatsApp, só que em papel). Baixado pelo painel /admin — toda vez que
// baixa, puxa os preços/produtos atuais do Redis, então "sempre atualizado"
// sem precisar gerar/subir nada manualmente.
//
// DOIS FORMATOS (pedido do usuário em 2026-12-11, à noite):
// - "normal" (A4): pra mandar no WhatsApp/digital, como já estava.
// - "livreto" (A5, mais denso — 6 produtos por página): pensado pra
//   IMPRIMIR — A5 é exatamente metade de uma folha A4. Imprimindo em modo
//   "Livreto/Folheto" (recurso nativo do Adobe Reader e da maioria das
//   impressoras) ele automaticamente reordena as páginas, põe 2 por folha
//   A4 e já deixa certinho pra dobrar no meio e grampear — vira uma
//   revista de verdade. Por isso as páginas aqui já nascem no tamanho
//   final (A5) e em ordem normal 1,2,3... — não precisamos (e não
//   devemos) reordenar nada na mão, quem faz a imposição é o próprio
//   leitor de PDF/impressora.
//
// Decisões de implementação, pra quem for mexer aqui depois:
// - @react-pdf/renderer não lê CSS nem fontes do navegador — por isso as
//   cores de categoria estão duplicadas em CATEGORY_COLORS
//   (src/lib/categories.ts) e usamos só as fontes embutidas (Helvetica),
//   sem registrar fonte externa (evita depender de buscar um arquivo de
//   fonte na hora de gerar o PDF).
// - As fotos dos produtos são de hosts externos (Amazon, Mercado Livre,
//   AliExpress, Magalu, Shopee) — baixamos cada uma com timeout e
//   concorrência limitada, com um User-Agent de navegador de verdade
//   (alguns CDNs com proteção anti-hotlink recusavam um UA de "bot"); se
//   não tivermos tempo/sucesso é usado um quadro "foto indisponível", pra
//   uma foto lenta/quebrada nunca travar o catálogo inteiro.
// - Cada categoria vira uma única seção (<Page> em JSX) com TODOS os
//   produtos dela — o react-pdf é quem decide sozinho em quantas páginas
//   físicas isso vira, preenchendo cada uma por completo antes de passar
//   pra próxima (versão antiga dividia manualmente "de 6 em 6", mas 6
//   cards reais não cabiam na altura real da folha, deixando página pela
//   metade — bug corrigido em 2026-12-11).
import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import QRCode from "qrcode";
import sharp from "sharp";
import type { Offer } from "@/lib/offers";
import { getCachedImages, setCachedImage } from "@/lib/image-cache";
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  CATEGORY_ORDER,
  type CategoryKey,
} from "@/lib/categories";
import { getPartnerName } from "@/lib/partner-name";

// Mesmo link do grupo de WhatsApp usado em src/components/AdGridSquares.tsx
// — duplicado aqui (em vez de importar aquele arquivo) de propósito: esse
// componente carrega outras coisas de cliente (anúncio, ícone) que não tem
// por que entrar na geração do PDF, que roda só no servidor. Se o link do
// grupo mudar, atualiza nos dois lugares.
const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/LgshlBUCCtNDKCiPMKPVrc?s=cl&p=a&iam=2";

export type CatalogFormat = "normal" | "livreto";

const SITE_URL = "https://clickbaixo.com.br";
const INK = "#14161a";
const ACCENT = "#c2750a";
const MUTED = "#6b7280";
const PAPER = "#f3f4f8";
const SAVINGS_RED = "#dc2626";

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// User-Agent de navegador de verdade — um nome de "bot" fazia alguns CDNs
// de parceiro (proteção anti-hotlink) recusarem o pedido ou devolver uma
// página de erro em vez da foto, o que contava como "imagem indisponível"
// mesmo a foto existindo normalmente.
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const IMAGE_ACCEPT = "image/avif,image/webp,image/apng,image/*,*/*;q=0.8";

// A causa mais provável de "algumas fotos aparecem, outras não" em
// produção: proteção de hotlink do CDN de cada parceiro, que recusa (ou
// devolve uma imagem de erro) um pedido sem o Referer do próprio site da
// loja — pedido vindo de um servidor (Vercel), sem o Referer certo, pode
// bater exatamente nesse bloqueio mesmo com um User-Agent de navegador.
// Mapeado a partir dos hosts de imagem realmente usados em data/offers.json.
const IMAGE_REFERER_BY_HOST: Record<string, string> = {
  "m.media-amazon.com": "https://www.amazon.com.br/",
  "http2.mlstatic.com": "https://www.mercadolivre.com.br/",
  "a-static.mlcdn.com.br": "https://www.magazineluiza.com.br/",
  "ae-pic-a1.aliexpress-media.com": "https://www.aliexpress.com/",
  "down-br.img.susercontent.com": "https://shopee.com.br/",
  "down-bs-br.img.susercontent.com": "https://shopee.com.br/",
  "down-tx-br.img.susercontent.com": "https://shopee.com.br/",
  "down-zl-br.img.susercontent.com": "https://shopee.com.br/",
};

function refererFor(url: string): string | undefined {
  try {
    const host = new URL(url).hostname;
    if (IMAGE_REFERER_BY_HOST[host]) return IMAGE_REFERER_BY_HOST[host];
    // Para um host que a gente não conhece de antemão, tenta um Referer
    // genérico do próprio host — melhor que nenhum, na maioria dos CDNs.
    return `https://${host}/`;
  } catch {
    return undefined;
  }
}

// Segundo Referer pra tentar nos hosts onde o primeiro não resolveu (ex.:
// 2026-12-14, as fotos do Magalu/a-static.mlcdn.com.br vinham 100% em
// "status 404" mesmo com o Referer de magazineluiza.com.br — testa o
// domínio do link de afiliado usado de verdade (magazinevoce.com.br) antes
// de desistir e cair pro proxy.
const EXTRA_REFERER_BY_HOST: Record<string, string> = {
  "a-static.mlcdn.com.br": "https://www.magazinevoce.com.br/",
};

function extraRefererFor(url: string): string | undefined {
  try {
    return EXTRA_REFERER_BY_HOST[new URL(url).hostname];
  } catch {
    return undefined;
  }
}

// ---- Imagens: baixa e converte pra data URI, com timeout e sem deixar
// uma imagem ruim derrubar o catálogo inteiro. ----
//
// Descoberto em 2026-12-14 (Valter reportou "a maioria das fotos não
// aparece mesmo com o jeito 'com fotos'"): o problema não é só o header
// Referer — os servidores do Vercel rodam em faixas de IP de datacenter
// (AWS), e CDNs grandes (Mercado Livre, Amazon) têm proteção anti-bot que
// bloqueia esse tipo de IP direto, não importa o header que a gente
// manda. Headers de navegador sozinhos não resolvem isso.
//
// Por isso, além das 2 variantes diretas (com/sem Referer), tentamos uma
// 3ª via um proxy de imagem público (wsrv.nl, usado por muitos sites pra
// redimensionar/otimizar imagem de terceiros) — o pedido sai do IP do
// wsrv.nl, não do Vercel, então não cai no mesmo bloqueio.
const IMAGE_PROXY_BASE = "https://wsrv.nl/";
function proxyUrlFor(url: string): string {
  // output=jpg garante um content-type previsível mesmo pra fonte em
  // webp/avif; w=900 é mais que suficiente pro tamanho usado no PDF e
  // mantém o arquivo baixado pequeno.
  return `${IMAGE_PROXY_BASE}?url=${encodeURIComponent(url)}&output=jpg&w=900&q=82`;
}

// Baixa 1 foto ao vivo (tentativas direta/direta-sem-referer/proxy, como
// antes) e, se der certo, guarda no cache persistente (image-cache.ts) pra
// nunca mais precisar buscar essa mesma URL na rede do parceiro de novo.
// Exportada porque /api/admin/cache-imagens (pré-carregamento em lotes
// pequenos, sem risco de estourar o tempo da função serverless) chama isso
// direto, uma foto de cada vez, fora do fluxo de montar o PDF.
export async function fetchImageDataUri(
  url: string,
  timeoutMs = 5000
): Promise<{ dataUri: string | null; reason?: string }> {
  const referer = refererFor(url);
  const extraReferer = extraRefererFor(url);
  const directHeaders: Record<string, string> = {
    "User-Agent": BROWSER_UA,
    Accept: IMAGE_ACCEPT,
    "Sec-Fetch-Dest": "image",
    "Sec-Fetch-Mode": "no-cors",
    "Sec-Fetch-Site": "cross-site",
  };
  const attempts: Array<{ fetchUrl: string; headers: Record<string, string> }> = [
    { fetchUrl: url, headers: { ...directHeaders, ...(referer ? { Referer: referer } : {}) } },
    ...(extraReferer
      ? [{ fetchUrl: url, headers: { ...directHeaders, Referer: extraReferer } }]
      : []),
    { fetchUrl: url, headers: directHeaders },
    // Último recurso: via proxy de imagem público, que não bate no bloqueio
    // de IP de datacenter que os dois tentativas diretas acima podem sofrer.
    { fetchUrl: proxyUrlFor(url), headers: { "User-Agent": BROWSER_UA, Accept: IMAGE_ACCEPT } },
  ];
  let lastReason = "erro desconhecido";
  for (const { fetchUrl, headers } of attempts) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(fetchUrl, { signal: controller.signal, headers });
      clearTimeout(timer);
      if (!res.ok) {
        lastReason = `status ${res.status}`;
        continue;
      }
      const contentType = res.headers.get("content-type") ?? "image/jpeg";
      if (!contentType.startsWith("image/")) {
        lastReason = `content-type ${contentType}`;
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      // Uma foto de produto de e-commerce quase sempre é pequena (dezenas a
      // poucas centenas de KB) — o limite aqui é só pra pegar o caso raro de
      // uma foto gigante e virar "foto indisponível" em vez de deixar o PDF
      // enorme; não cacheamos no Redis acima de um certo tamanho total
      // (MAX_CACHEABLE_BYTES em route.ts), mas isso não impede o PDF de ser
      // gerado e entregue normalmente.
      if (buf.length === 0) {
        lastReason = "resposta vazia";
        continue;
      }
      if (buf.length > 1_200_000) {
        lastReason = `imagem grande demais (${buf.length} bytes)`;
        continue;
      }
      // Descoberto em 2026-12-14 (fotos continuavam sumindo mesmo depois do
      // download dar certo, mesmo já guardadas no cache): a biblioteca que
      // monta o PDF (@react-pdf/renderer) só sabe desenhar JPG e PNG — ela
      // rejeita (e simplesmente não desenha, ficando a foto em branco) uma
      // imagem em WEBP, e a maioria dos parceiros (Mercado Livre à frente)
      // serve as fotos de produto nesse formato. Então, não importa o
      // content-type que veio: converte SEMPRE pra JPEG de verdade aqui,
      // antes de guardar ou usar — isso garante que todo PDF consegue
      // desenhar a imagem, em vez de confiar que o formato de origem já
      // era compatível.
      let jpegBuf: Buffer;
      try {
        jpegBuf = await sharp(buf).rotate().jpeg({ quality: 82 }).toBuffer();
      } catch (err) {
        lastReason = `falha ao converter imagem pra jpeg: ${err instanceof Error ? err.message : String(err)}`;
        continue;
      }
      const dataUri = `data:image/jpeg;base64,${jpegBuf.toString("base64")}`;
      // Escreve no cache persistente em paralelo (não espera, não trava o
      // retorno) — a próxima vez que QUALQUER catálogo precisar dessa
      // mesma foto, vem do Redis, nunca mais da rede do parceiro.
      void setCachedImage(url, dataUri);
      return { dataUri };
    } catch (err) {
      lastReason = err instanceof Error && err.name === "AbortError" ? "timeout" : String(err);
    }
  }
  return { dataUri: null, reason: lastReason };
}

// Baixa várias imagens em paralelo, em lotes (pra não abrir centenas de
// conexões de uma vez), respeitando um orçamento de tempo total — passado
// esse prazo, para de tentar baixar mais fotos e usa o quadro "foto
// indisponível" nas que faltarem, pra nunca deixar o catálogo inteiro
// travado esperando a rede de algum parceiro que está lenta.
export interface ImageFetchStats {
  ok: number;
  total: number;
}

async function fetchImagesInBatches(
  urls: string[],
  {
    batchSize = 60,
    budgetMs = 45_000,
    retries = 0,
  }: { batchSize?: number; budgetMs?: number; retries?: number } = {}
): Promise<{ map: Map<string, string | null>; stats: ImageFetchStats }> {
  const result = new Map<string, string | null>();
  const unique = Array.from(new Set(urls));
  const deadline = Date.now() + budgetMs;
  const failReasons = new Map<string, number>(); // host -> contagem, só pra log

  // Antes de buscar qualquer coisa na rede, confere o cache persistente
  // (Redis) numa tacada só — qualquer foto que o botão "Guardar fotos dos
  // produtos" (ou uma montagem anterior do catálogo) já tenha baixado com
  // sucesso vem daqui, instantânea, sem depender da rede do parceiro.
  const cached = await getCachedImages(unique);
  const pending: string[] = [];
  for (const u of unique) {
    const hit = cached.get(u);
    if (hit) {
      result.set(u, hit);
    } else {
      pending.push(u);
    }
  }

  for (let i = 0; i < pending.length; i += batchSize) {
    if (Date.now() >= deadline) break;
    const batch = pending.slice(i, i + batchSize);
    const settled = await Promise.all(
      batch.map(async (u) => {
        let data = await fetchImageDataUri(u);
        // O livreto tem bem menos produtos que o catálogo completo (só os
        // com desconto), então dá pra bancar tentar de novo uma vez numa
        // foto que falhou — o orçamento de tempo total continua valendo,
        // então isso nunca vira um laço sem fim.
        for (
          let tentativa = 0;
          data.dataUri === null && tentativa < retries && Date.now() < deadline;
          tentativa++
        ) {
          data = await fetchImageDataUri(u);
        }
        return [u, data] as const;
      })
    );
    for (const [u, d] of settled) {
      result.set(u, d.dataUri);
      if (d.dataUri === null) {
        let host = "desconhecido";
        try {
          host = new URL(u).hostname;
        } catch {
          // mantém "desconhecido"
        }
        const key = `${host} — ${d.reason ?? "sem motivo"}`;
        failReasons.set(key, (failReasons.get(key) ?? 0) + 1);
      }
    }
  }
  // Log pra dar pra ver no painel do Vercel (Functions → Logs) o motivo
  // real de uma foto não vir, caso ainda falhe muita coisa em produção —
  // sem isso, ficamos só adivinhando de longe por que uma foto não veio.
  const okCount = [...result.values()].filter((v) => v !== null).length;
  console.log(
    `[catalogo] fotos: ${okCount}/${result.size} tentadas (${unique.length} únicas no total) ok` +
      (failReasons.size
        ? "; falhas: " +
          [...failReasons.entries()].map(([k, v]) => `${k} (${v}x)`).join(" | ")
        : "")
  );
  return { map: result, stats: { ok: okCount, total: unique.length } };
}

async function makeQrDataUri(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: 240,
    color: { dark: INK, light: "#ffffff" },
  });
}

// ---- Formato "normal" (A4) — catálogo digital, pra WhatsApp etc. ----
const normalStyles = StyleSheet.create({
  page: {
    paddingTop: 26,
    paddingBottom: 40,
    paddingHorizontal: 26,
    fontFamily: "Helvetica",
    backgroundColor: PAPER,
  },
  coverPage: {
    backgroundColor: INK,
    padding: 0,
  },
  coverSwooshBig: {
    position: "absolute",
    top: -220,
    right: -160,
    width: 560,
    height: 560,
    borderRadius: 280,
    backgroundColor: ACCENT,
    opacity: 0.16,
  },
  coverSwooshSmall: {
    position: "absolute",
    bottom: -140,
    left: -120,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: "#2a6df0",
    opacity: 0.14,
  },
  coverDiagStripe: {
    position: "absolute",
    top: 210,
    left: -80,
    width: 760,
    height: 86,
    backgroundColor: ACCENT,
    opacity: 0.9,
    transform: "rotate(-7deg)",
  },
  coverInner: {
    flex: 1,
    justifyContent: "space-between",
    padding: 42,
  },
  coverTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  coverLogoMark: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  coverLogoMarkText: {
    color: "#ffffff",
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
  },
  coverWordmark: {
    color: "#ffffff",
    fontSize: 34,
    fontFamily: "Helvetica-Bold",
    marginLeft: 14,
  },
  coverEditionPill: {
    marginLeft: "auto",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  coverEditionPillText: {
    color: "#ffffff",
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
  },
  coverMiddle: {
    alignItems: "center",
  },
  coverKicker: {
    color: "#ffffff",
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: "center",
  },
  coverTagline: {
    color: "#ffffff",
    fontSize: 40,
    fontFamily: "Helvetica-Bold",
    marginBottom: 14,
    textAlign: "center",
  },
  coverTaglineAccent: {
    color: ACCENT,
  },
  coverSubtitle: {
    color: "#d7dae1",
    fontSize: 12,
    textAlign: "center",
    maxWidth: 380,
    lineHeight: 1.6,
    marginBottom: 20,
  },
  partnerStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  partnerPill: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  partnerPillText: {
    color: "#ffffff",
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
  },
  coverBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  coverEdition: {
    color: "#9aa0ab",
    fontSize: 8.5,
    maxWidth: 300,
    lineHeight: 1.5,
  },
  coverQrBox: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 3,
    borderColor: ACCENT,
  },
  coverQrImg: {
    width: 84,
    height: 84,
  },
  coverQrCaption: {
    fontSize: 8,
    color: INK,
    fontFamily: "Helvetica-Bold",
    marginTop: 6,
    textAlign: "center",
    maxWidth: 96,
  },
  categoryBand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginBottom: 16,
  },
  categoryBandLeft: {
    flexDirection: "column",
  },
  categoryBandTitle: {
    color: "#ffffff",
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
  },
  categoryBandBrand: {
    color: "#ffffff",
    fontSize: 9,
    opacity: 0.85,
    marginTop: 2,
  },
  categoryBandCountPill: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  categoryBandCountText: {
    color: "#ffffff",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  card: {
    width: "48%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e8e9ee",
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  cardTopBar: {
    height: 4,
    borderRadius: 2,
    marginBottom: 10,
    marginHorizontal: -2,
  },
  cardImageBox: {
    width: "100%",
    height: 150,
    backgroundColor: "#f4f6fb",
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: 150,
    objectFit: "contain",
    borderRadius: 7,
  },
  cardImagePlaceholder: {
    fontSize: 8,
    color: MUTED,
    textAlign: "center",
  },
  discountBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: SAVINGS_RED,
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  discountBadgeText: {
    color: "#ffffff",
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
  },
  cardTitle: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: INK,
    marginBottom: 8,
    lineHeight: 1.35,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  priceBlock: { flexGrow: 1 },
  priceOld: {
    fontSize: 8.5,
    color: MUTED,
    textDecoration: "line-through",
  },
  priceNew: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#15803d",
    marginTop: 1,
  },
  partnerLabel: {
    fontSize: 7.5,
    color: "#ffffff",
    backgroundColor: "#475569",
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 5,
    marginTop: 4,
    alignSelf: "flex-start",
  },
  qrBlock: {
    alignItems: "center",
    backgroundColor: "#f4f6fb",
    borderRadius: 8,
    padding: 5,
  },
  qrMini: {
    width: 48,
    height: 48,
  },
  qrMiniCaption: {
    fontSize: 6,
    color: INK,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    width: 52,
    marginTop: 3,
    lineHeight: 1.2,
  },
  footer: {
    position: "absolute",
    bottom: 16,
    left: 26,
    right: 26,
    borderTopWidth: 1.4,
    borderTopColor: "#d8dae3",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 8,
    color: MUTED,
  },
  footerBrand: {
    fontFamily: "Helvetica-Bold",
    color: INK,
  },
});

// ---- Formato "livreto" (A5) — pra IMPRIMIR em modo folheto/livreto e
// grampear no meio. Mesma estrutura de chaves que normalStyles, só que
// tudo recalculado pra caber 6 produtos por página (grade 2x3) numa
// folha A5 (420x595pt — metade de um A4), testado e ajustado visualmente
// (ver nota de 2026-12-11/12 no commit). ----
const bookletStyles = StyleSheet.create({
  page: {
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 16,
    fontFamily: "Helvetica",
    backgroundColor: PAPER,
  },
  coverPage: {
    backgroundColor: INK,
    padding: 0,
    // As formas decorativas abaixo (bolhas e a faixa diagonal) são de
    // propósito maiores que a largura real da meia-folha, pra sempre cobrir
    // o canto mesmo depois de girar. Sem "overflow: hidden" aqui, o pedaço
    // que sobra da forma não é cortado — ele continua sendo desenhado por
    // cima da página vizinha na mesma folha física (capa "vazando" pro lado
    // de outra categoria, reportado pelo usuário). Isso prende o desenho
    // dentro do retângulo da própria meia-folha.
    overflow: "hidden",
  },
  coverSwooshBig: {
    position: "absolute",
    top: -150,
    right: -110,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: ACCENT,
    opacity: 0.16,
  },
  coverSwooshSmall: {
    position: "absolute",
    bottom: -100,
    left: -90,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#2a6df0",
    opacity: 0.14,
  },
  coverDiagStripe: {
    position: "absolute",
    top: 148,
    left: -60,
    width: 540,
    height: 56,
    backgroundColor: ACCENT,
    opacity: 0.9,
    transform: "rotate(-7deg)",
  },
  coverInner: {
    flex: 1,
    justifyContent: "space-between",
    padding: 24,
  },
  coverTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  coverLogoMark: {
    width: 30,
    height: 30,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  coverLogoMarkText: {
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
  },
  coverWordmark: {
    color: "#ffffff",
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    marginLeft: 9,
  },
  coverEditionPill: {
    marginLeft: "auto",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 7,
  },
  coverEditionPillText: {
    color: "#ffffff",
    fontSize: 6,
    fontFamily: "Helvetica-Bold",
  },
  coverMiddle: {
    alignItems: "center",
  },
  coverKicker: {
    color: "#ffffff",
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.3,
    marginBottom: 6,
    textAlign: "center",
  },
  coverTagline: {
    color: "#ffffff",
    fontSize: 26,
    fontFamily: "Helvetica-Bold",
    marginBottom: 9,
    textAlign: "center",
  },
  coverTaglineAccent: {
    color: ACCENT,
  },
  coverSubtitle: {
    color: "#d7dae1",
    fontSize: 8.5,
    textAlign: "center",
    maxWidth: 270,
    lineHeight: 1.5,
    marginBottom: 13,
  },
  partnerStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
  },
  partnerPill: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    paddingVertical: 3.5,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  partnerPillText: {
    color: "#ffffff",
    fontSize: 6,
    fontFamily: "Helvetica-Bold",
  },
  coverBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  coverEdition: {
    color: "#9aa0ab",
    fontSize: 6,
    maxWidth: 180,
    lineHeight: 1.4,
  },
  coverQrBox: {
    backgroundColor: "#ffffff",
    borderRadius: 9,
    padding: 7,
    alignItems: "center",
    borderWidth: 2.5,
    borderColor: ACCENT,
  },
  coverQrImg: {
    width: 56,
    height: 56,
  },
  coverQrCaption: {
    fontSize: 6,
    color: INK,
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
    textAlign: "center",
    maxWidth: 70,
  },
  categoryBand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 7,
    marginBottom: 8,
  },
  categoryBandLeft: {
    flexDirection: "column",
  },
  categoryBandTitle: {
    color: "#ffffff",
    fontSize: 12.5,
    fontFamily: "Helvetica-Bold",
  },
  categoryBandBrand: {
    color: "#ffffff",
    fontSize: 6,
    opacity: 0.85,
    marginTop: 1,
  },
  categoryBandCountPill: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 999,
    paddingVertical: 3.5,
    paddingHorizontal: 7,
  },
  categoryBandCountText: {
    color: "#ffffff",
    fontSize: 6,
    fontFamily: "Helvetica-Bold",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  card: {
    width: "48.5%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e8e9ee",
    borderRadius: 7,
    padding: 6,
    marginBottom: 7,
  },
  cardTopBar: {
    height: 2.5,
    borderRadius: 1.5,
    marginBottom: 4,
    marginHorizontal: -1,
  },
  cardImageBox: {
    width: "100%",
    height: 58,
    backgroundColor: "#f4f6fb",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: 58,
    objectFit: "contain",
    borderRadius: 5,
  },
  cardImagePlaceholder: {
    fontSize: 5.5,
    color: MUTED,
    textAlign: "center",
  },
  discountBadge: {
    position: "absolute",
    top: 3,
    right: 3,
    backgroundColor: SAVINGS_RED,
    borderRadius: 3,
    paddingVertical: 1.5,
    paddingHorizontal: 3.5,
  },
  discountBadgeText: {
    color: "#ffffff",
    fontSize: 6,
    fontFamily: "Helvetica-Bold",
  },
  cardTitle: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: INK,
    marginBottom: 3,
    lineHeight: 1.2,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  priceBlock: { flexGrow: 1 },
  priceOld: {
    fontSize: 5.5,
    color: MUTED,
    textDecoration: "line-through",
  },
  priceNew: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: "#15803d",
    marginTop: 0.5,
  },
  partnerLabel: {
    fontSize: 5,
    color: "#ffffff",
    backgroundColor: "#475569",
    borderRadius: 3,
    paddingVertical: 1,
    paddingHorizontal: 3,
    marginTop: 2,
    alignSelf: "flex-start",
  },
  qrBlock: {
    alignItems: "center",
    backgroundColor: "#f4f6fb",
    borderRadius: 5,
    padding: 2.5,
  },
  qrMini: {
    width: 32,
    height: 32,
  },
  qrMiniCaption: {
    fontSize: 4.3,
    color: INK,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    width: 36,
    marginTop: 2,
    lineHeight: 1.1,
  },
  footer: {
    position: "absolute",
    bottom: 9,
    left: 16,
    right: 16,
    borderTopWidth: 1,
    borderTopColor: "#d8dae3",
    paddingTop: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 5.5,
    color: MUTED,
  },
  footerBrand: {
    fontFamily: "Helvetica-Bold",
    color: INK,
  },
});

function stylesFor(format: CatalogFormat) {
  return format === "livreto" ? bookletStyles : normalStyles;
}
function pageSizeFor(format: CatalogFormat): "A4" | "A5" {
  return format === "livreto" ? "A5" : "A4";
}
// No livreto o cartão é bem menor, então o nome cabe mais curto do que
// no normal.
function titleMaxLenFor(format: CatalogFormat): number {
  return format === "livreto" ? 58 : 90;
}

// Pedido do usuário em 2026-12-14: nada de cortar o nome do produto no
// meio de uma palavra com "..." — fica parecendo frase quebrada. Os
// títulos que a gente recebe (raspados de Mercado Livre/Amazon/etc) são
// o nome real do produto seguido de uma lista de palavra-chave de SEO
// ("Nome do Produto, Compatível com X, Y, Z, Cor Tal, ..."). Catálogo de
// venda de verdade — tipo Avon, Natura, ou as revistas de "revendedora"
// que vendem de tudo (brinquedo, bijuteria, roupa) — mostra só o nome
// curto e limpo do produto; o resto (compatibilidade, variações) fica
// pra conferir no site, por isso tem o QR code em cada card. Então, em
// vez de truncar numa contagem fixa de caracteres, tenta cortar num
// ponto natural da frase (vírgula, travessão, parênteses) — fica lendo
// como um nome de produto normal, nunca como uma frase cortada ao meio.
function shortTitle(title: string, maxLen: number): string {
  if (title.length <= maxLen) return title;
  const cutMarks = [" - ", " – ", ", ", " (", " | "];
  for (const mark of cutMarks) {
    const idx = title.indexOf(mark);
    // só aceita esse corte se sobrar um nome de tamanho razoável (nem
    // curto demais tipo "Kit", nem passando do limite do cartão)
    if (idx >= 12 && idx <= maxLen) {
      return title.slice(0, idx).trim();
    }
  }
  // Sem pontuação natural dentro do limite: corta na última palavra
  // inteira antes do limite (nunca no meio dela), sem reticências.
  const slice = title.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > maxLen * 0.5 ? slice.slice(0, lastSpace) : slice).trim();
}

interface PreparedOffer {
  offer: Offer;
  imageDataUri: string | null;
  qrDataUri: string;
}

// Conteúdo de um "card" que não é produto — usado pra preencher os
// espaços vazios quando uma categoria termina sem completar a grade de 6
// (pedido do usuário em 2026-12-14: "não deixa em branco, bota alguma
// informação ou publicidade"). Alterna entre convidar pro grupo de
// WhatsApp, lembrar do site e uma dica rápida — nunca o mesmo QR duas
// vezes seguidas na mesma página.
interface FillerContent {
  kicker: string;
  title: string;
  subtitle: string;
  qrDataUri: string;
  qrCaption: string;
}

function buildFillerPool(homeQr: string, whatsappQr: string): FillerContent[] {
  return [
    {
      kicker: "GRUPO VIP",
      title: "Ofertas antes de todo mundo",
      subtitle: "Entra no grupo do WhatsApp e recebe os descontos na hora, direto no celular.",
      qrDataUri: whatsappQr,
      qrCaption: "Escaneie e\nentre no grupo",
    },
    {
      kicker: "CATÁLOGO COMPLETO",
      title: "Tem muito mais no site",
      subtitle: "Esse livreto é só uma parte — no site tem todas as categorias, sempre atualizadas.",
      qrDataUri: homeQr,
      qrCaption: "Escaneie e\nveja tudo",
    },
    {
      kicker: "DICA RÁPIDA",
      title: "Preço muda toda hora",
      subtitle: "O preço da oferta pode mudar depois da impressão — confira sempre no site antes de comprar.",
      qrDataUri: homeQr,
      qrCaption: "Escaneie e\nconfira o preço",
    },
  ];
}

function ProductCard({
  item,
  color,
  format,
}: {
  item: PreparedOffer;
  color: string;
  format: CatalogFormat;
}) {
  const styles = stylesFor(format);
  const maxLen = titleMaxLenFor(format);
  const { offer, imageDataUri, qrDataUri } = item;
  const discountPct =
    offer.priceOld && offer.priceOld > offer.priceNew
      ? Math.round((1 - offer.priceNew / offer.priceOld) * 100)
      : null;
  return (
    <View style={styles.card} wrap={false}>
      <View style={[styles.cardTopBar, { backgroundColor: color }]} />
      <View style={styles.cardImageBox}>
        {imageDataUri ? (
          // eslint-disable-next-line jsx-a11y/alt-text
          <Image src={imageDataUri} style={styles.cardImage} />
        ) : (
          <Text style={styles.cardImagePlaceholder}>Foto indisponível</Text>
        )}
        {discountPct ? (
          <View style={styles.discountBadge}>
            <Text style={styles.discountBadgeText}>-{discountPct}%</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.cardTitle}>{shortTitle(offer.title, maxLen)}</Text>
      <View style={styles.cardBottomRow}>
        <View style={styles.priceBlock}>
          {offer.priceOld && discountPct ? (
            <Text style={styles.priceOld}>De {formatBRL(offer.priceOld)}</Text>
          ) : null}
          <Text style={styles.priceNew}>{formatBRL(offer.priceNew)}</Text>
          <Text style={styles.partnerLabel}>{getPartnerName(offer.affiliateUrl)}</Text>
        </View>
        <View style={styles.qrBlock}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={qrDataUri} style={styles.qrMini} />
          <Text style={styles.qrMiniCaption}>Escaneie{"\n"}e compre</Text>
        </View>
      </View>
    </View>
  );
}

// Preenche o espaço que sobraria em branco quando uma categoria termina
// sem completar a grade de 6 (pedido do usuário em 2026-12-14). Usa a
// mesma "moldura" do ProductCard (mesmo tamanho, mesma borda) pra encaixar
// certinho no grid, mas com um visual claramente diferente (fundo da cor
// da categoria, não branco) — pra não parecer produto sem foto.
function FillerCard({
  content,
  color,
  format,
}: {
  content: FillerContent;
  color: string;
  format: CatalogFormat;
}) {
  const styles = stylesFor(format);
  return (
    <View style={[styles.card, { backgroundColor: color, justifyContent: "space-between" }]} wrap={false}>
      <View>
        <Text style={[styles.cardImagePlaceholder, { color: "#ffffff", opacity: 0.75, textAlign: "left", fontFamily: "Helvetica-Bold", letterSpacing: 0.5 }]}>
          {content.kicker}
        </Text>
        <Text style={[styles.cardTitle, { color: "#ffffff", marginTop: 3 }]}>{content.title}</Text>
        <Text style={[styles.priceOld, { color: "#ffffff", opacity: 0.85, textDecoration: "none" }]}>
          {content.subtitle}
        </Text>
      </View>
      <View style={styles.cardBottomRow}>
        <View style={{ flexGrow: 1 }} />
        <View style={[styles.qrBlock, { backgroundColor: "#ffffff", borderRadius: 4, padding: 2 }]}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={content.qrDataUri} style={styles.qrMini} />
          <Text style={[styles.qrMiniCaption, { color: INK }]}>{content.qrCaption}</Text>
        </View>
      </View>
    </View>
  );
}

// Uma única <Page> por categoria — mesmo que tenha 40 produtos. O
// react-pdf quebra sozinho em quantas páginas físicas forem precisas,
// preenchendo cada uma até onde os cards cabem de verdade. A faixa
// colorida e o rodapé são `fixed`, então repetem em toda página física
// que essa categoria ocupar; cada card tem `wrap={false}` pra nunca ser
// cortado ao meio entre duas páginas.
// Quantos cards cabem numa página A4 do catálogo normal, 2 por linha —
// validado com um teste de render local em 2026-12-14 (16 produtos viraram
// exatamente 4 páginas de 4, sem sobrar nem faltar linha). Antes disso o
// react-pdf auto-quebrava a página sozinho sem a gente saber quantos cards
// cada uma tinha, então não dava pra saber se sobrava espaço pra preencher.
const NORMAL_GRID_CAPACITY = 4;

function CategoryPage({
  category,
  items,
  fillers,
  totalInCategory,
  format,
}: {
  category: CategoryKey;
  items: PreparedOffer[];
  fillers: FillerContent[];
  totalInCategory: number;
  format: CatalogFormat;
}) {
  const styles = stylesFor(format);
  const color = CATEGORY_COLORS[category];
  return (
    <Page size={pageSizeFor(format)} style={styles.page}>
      <View style={[styles.categoryBand, { backgroundColor: color }]} fixed>
        <View style={styles.categoryBandLeft}>
          <Text style={styles.categoryBandTitle}>{CATEGORY_LABELS[category]}</Text>
          <Text style={styles.categoryBandBrand}>clickbaixo.com.br</Text>
        </View>
        <View style={styles.categoryBandCountPill}>
          <Text style={styles.categoryBandCountText}>
            {totalInCategory} {totalInCategory === 1 ? "oferta" : "ofertas"}
          </Text>
        </View>
      </View>
      <View style={styles.grid}>
        {items.map((item) => (
          <ProductCard key={item.offer.id} item={item} color={color} format={format} />
        ))}
        {fillers.map((filler, idx) => (
          <FillerCard key={`filler-${idx}`} content={filler} color={color} format={format} />
        ))}
      </View>
      <View style={styles.footer} fixed>
        <Text style={styles.footerBrand}>Clickbaixo — catálogo de ofertas</Text>
        <Text
          render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
        />
      </View>
    </Page>
  );
}

function CoverPage({
  editionLabel,
  homeQr,
  format,
}: {
  editionLabel: string;
  homeQr: string;
  format: CatalogFormat;
}) {
  const styles = stylesFor(format);
  const partners = ["Amazon", "Mercado Livre", "AliExpress", "Magalu", "Shopee"];
  return (
    <Page size={pageSizeFor(format)} style={[styles.page, styles.coverPage]}>
      <View style={styles.coverSwooshBig} />
      <View style={styles.coverSwooshSmall} />
      <View style={styles.coverDiagStripe} />
      <View style={styles.coverInner}>
        <View style={styles.coverTopRow}>
          <View style={[styles.coverLogoMark, { backgroundColor: ACCENT }]}>
            <Text style={styles.coverLogoMarkText}>C</Text>
          </View>
          <Text style={styles.coverWordmark}>Clickbaixo</Text>
          <View style={styles.coverEditionPill}>
            <Text style={styles.coverEditionPillText}>
              {new Date()
                .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
                .toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={styles.coverMiddle}>
          <Text style={styles.coverKicker}>AS MELHORES OFERTAS DA INTERNET</Text>
          <Text style={styles.coverTagline}>
            Catálogo de{"\n"}
            <Text style={styles.coverTaglineAccent}>Ofertas</Text>
          </Text>
          <Text style={styles.coverSubtitle}>
            TVs, celulares, eletrodomésticos, pet shop e muito mais — os
            melhores preços reunidos num só lugar, com desconto já aplicado.
          </Text>
          <View style={styles.partnerStrip}>
            {partners.map((p) => (
              <View key={p} style={styles.partnerPill}>
                <Text style={styles.partnerPillText}>{p}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.coverBottomRow}>
          <Text style={styles.coverEdition}>{editionLabel}</Text>
          <View style={styles.coverQrBox}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={homeQr} style={styles.coverQrImg} />
            <Text style={styles.coverQrCaption}>
              Aponte a câmera{"\n"}e veja tudo
            </Text>
          </View>
        </View>
      </View>
    </Page>
  );
}

// ============================================================
// LIVRETO: imposição de livreto (saddle-stitch) pronta pra imprimir.
// ------------------------------------------------------------
// Pedido do usuário em 2026-12-12: nada de abrir o Adobe Reader e achar o
// recurso "Imprimir Livreto" — ele quer abrir o PDF e já poder imprimir e
// grampear. Então, em vez de gerar páginas A5 em ordem normal (1,2,3...) e
// depender do leitor/impressora pra reorganizar, aqui já fazemos essa
// reorganização ("imposição") nós mesmos: cada página física do PDF é uma
// folha A4 DEITADA com duas páginas A5 lado a lado, já na ordem certa de
// miolo de revista (a famosa conta de "página 8 do lado da página 1").
//
// Matemática padrão de livreto com grampo central (N = total de páginas
// lógicas, sempre múltiplo de 4 — completamos com páginas em branco se
// faltar): pra cada folha i (1 a N/4):
//   frente: página (N - 2i + 2) à esquerda, página (2i - 1) à direita
//   verso:  página (2i)         à esquerda, página (N - 2i + 1) à direita
// Empilhando as folhas nessa ordem, imprimindo frente-e-verso e dobrando
// no meio, as páginas saem na ordem de leitura certa (1, 2, 3, 4...).
const SHEET_SIZE: [number, number] = [841.89, 595.28]; // A4 deitado, em pontos
const HALF_WIDTH = SHEET_SIZE[0] / 2;
const HALF_HEIGHT = SHEET_SIZE[1];

type LogicalPage =
  | { kind: "cover"; editionLabel: string; homeQr: string }
  | {
      kind: "category";
      category: CategoryKey;
      items: PreparedOffer[];
      // Cards de preenchimento (ver FillerContent acima), só quando a
      // categoria termina sem completar a grade de 6 nessa página — em
      // geral vazio.
      fillers: FillerContent[];
      totalInCategory: number;
      label: string;
    }
  | { kind: "backcover"; homeQr: string }
  | { kind: "blank" };

function CoverContent({ editionLabel, homeQr }: { editionLabel: string; homeQr: string }) {
  const styles = bookletStyles;
  const partners = ["Amazon", "Mercado Livre", "AliExpress", "Magalu", "Shopee"];
  return (
    <View
      style={[
        styles.page,
        styles.coverPage,
        { width: HALF_WIDTH, height: HALF_HEIGHT, position: "relative" },
      ]}
    >
      <View style={styles.coverSwooshBig} />
      <View style={styles.coverSwooshSmall} />
      <View style={styles.coverDiagStripe} />
      <View style={styles.coverInner}>
        <View style={styles.coverTopRow}>
          <View style={[styles.coverLogoMark, { backgroundColor: ACCENT }]}>
            <Text style={styles.coverLogoMarkText}>C</Text>
          </View>
          <Text style={styles.coverWordmark}>Clickbaixo</Text>
          <View style={styles.coverEditionPill}>
            <Text style={styles.coverEditionPillText}>
              {new Date()
                .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
                .toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={styles.coverMiddle}>
          <Text style={styles.coverKicker}>AS MELHORES OFERTAS DA INTERNET</Text>
          <Text style={styles.coverTagline}>
            Catálogo de{"\n"}
            <Text style={styles.coverTaglineAccent}>Ofertas</Text>
          </Text>
          <Text style={styles.coverSubtitle}>
            Só o que tem desconto de verdade — TVs, celulares,
            eletrodomésticos, pet shop e muito mais, com preço já baixo.
          </Text>
          <View style={styles.partnerStrip}>
            {partners.map((p) => (
              <View key={p} style={styles.partnerPill}>
                <Text style={styles.partnerPillText}>{p}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.coverBottomRow}>
          <Text style={styles.coverEdition}>{editionLabel}</Text>
          <View style={styles.coverQrBox}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={homeQr} style={styles.coverQrImg} />
            <Text style={styles.coverQrCaption}>Aponte a câmera{"\n"}e veja tudo</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function CategoryContent({
  category,
  items,
  fillers,
  totalInCategory,
  label,
}: {
  category: CategoryKey;
  items: PreparedOffer[];
  fillers: FillerContent[];
  totalInCategory: number;
  label: string;
}) {
  const styles = bookletStyles;
  const color = CATEGORY_COLORS[category];
  return (
    <View style={[styles.page, { width: HALF_WIDTH, height: HALF_HEIGHT, position: "relative" }]}>
      <View style={[styles.categoryBand, { backgroundColor: color }]}>
        <View style={styles.categoryBandLeft}>
          <Text style={styles.categoryBandTitle}>{CATEGORY_LABELS[category]}</Text>
          <Text style={styles.categoryBandBrand}>clickbaixo.com.br</Text>
        </View>
        <View style={styles.categoryBandCountPill}>
          <Text style={styles.categoryBandCountText}>
            {totalInCategory} {totalInCategory === 1 ? "oferta" : "ofertas"}
          </Text>
        </View>
      </View>
      <View style={styles.grid}>
        {items.map((item) => (
          <ProductCard key={item.offer.id} item={item} color={color} format="livreto" />
        ))}
        {fillers.map((filler, idx) => (
          <FillerCard key={`filler-${idx}`} content={filler} color={color} format="livreto" />
        ))}
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerBrand}>Clickbaixo — catálogo de ofertas</Text>
        <Text>{label}</Text>
      </View>
    </View>
  );
}

function BlankContent() {
  return (
    <View
      style={[bookletStyles.page, { width: HALF_WIDTH, height: HALF_HEIGHT, position: "relative" }]}
    />
  );
}

function LogicalPageView({ page }: { page: LogicalPage }) {
  if (page.kind === "cover") {
    return <CoverContent editionLabel={page.editionLabel} homeQr={page.homeQr} />;
  }
  if (page.kind === "category") {
    return (
      <CategoryContent
        category={page.category}
        items={page.items}
        fillers={page.fillers}
        totalInCategory={page.totalInCategory}
        label={page.label}
      />
    );
  }
  if (page.kind === "backcover") {
    return <BackCoverContent homeQr={page.homeQr} />;
  }
  return <BlankContent />;
}

// Monta a folha física i (1-indexado) a partir da lista de páginas lógicas
// (já na ordem de leitura 1..N, 0-indexada no array). sheetIndex começa
// em 1. side é "frente" ou "verso".
function sheetPages(
  logicalPages: LogicalPage[],
  sheetIndex: number,
  side: "frente" | "verso"
): [LogicalPage, LogicalPage] {
  const N = logicalPages.length;
  const i = sheetIndex;
  const [leftNum, rightNum] =
    side === "frente" ? [N - 2 * i + 2, 2 * i - 1] : [2 * i, N - 2 * i + 1];
  return [logicalPages[leftNum - 1], logicalPages[rightNum - 1]];
}

function PhysicalSheet({ left, right }: { left: LogicalPage; right: LogicalPage }) {
  return (
    <Page size={SHEET_SIZE} style={{ flexDirection: "row" }}>
      <LogicalPageView page={left} />
      <View
        style={{
          position: "absolute",
          left: HALF_WIDTH - 0.5,
          top: 0,
          width: 0,
          height: HALF_HEIGHT,
          borderLeftWidth: 0.75,
          borderLeftColor: "#c7cad3",
          borderStyle: "dashed",
        }}
        fixed
      />
      <LogicalPageView page={right} />
    </Page>
  );
}

// ------------------------------------------------------------
// Pedido do usuário em 2026-12-14: nada de "partes"/volumes com folha de
// corte no meio — isso confundiu mais do que ajudou ("não entendi nada").
// Ele quer o jeito simples de antes: um livreto só, imprime frente e
// verso, dobra no meio e grampeia — pronto, igual revista de verdade.
// A borda de fora (lado aberto, oposto à dobra) pode sair em leve degrau
// com muita folha junta ("creep"/"shingling" — defeito físico de papel em
// qualquer encadernação de lombada canoa sem aparar) — o usuário confirmou
// que tudo bem aparar essa borda à mão com régua e estilete depois de
// grampeado, se quiser um acabamento mais reto (não precisa de guilhotina
// de gráfica pra isso). Por isso aqui não dividimos mais em volumes; só
// uma contracapa de verdade (em vez de página em branco) quando sobra
// espaço no fim.
function BackCoverContent({ homeQr }: { homeQr: string }) {
  const styles = bookletStyles;
  return (
    <View
      style={[
        styles.page,
        styles.coverPage,
        {
          width: HALF_WIDTH,
          height: HALF_HEIGHT,
          position: "relative",
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      <View style={styles.coverSwooshBig} />
      <View style={[styles.coverLogoMark, { backgroundColor: ACCENT, marginBottom: 10 }]}>
        <Text style={styles.coverLogoMarkText}>C</Text>
      </View>
      <Text style={[styles.coverWordmark, { fontSize: 18, marginLeft: 0 }]}>Clickbaixo</Text>
      <Text
        style={[
          styles.coverSubtitle,
          { marginTop: 10, marginBottom: 14, maxWidth: 220 },
        ]}
      >
        Toda semana tem oferta nova. Aponte a câmera e confira tudo.
      </Text>
      <View style={styles.coverQrBox}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image src={homeQr} style={styles.coverQrImg} />
        <Text style={styles.coverQrCaption}>clickbaixo{"\n"}.com.br</Text>
      </View>
    </View>
  );
}

export type BookletSide = "ambos" | "frente" | "verso";

async function buildBookletPdf(
  offers: Offer[],
  { includeImages, side = "ambos" }: { includeImages: boolean; side?: BookletSide }
): Promise<{ buffer: Buffer; imageStats: ImageFetchStats | null }> {
  // Só entra na revista impressa quem tem desconto de verdade (pedido do
  // usuário em 2026-12-12) — reduz bastante a quantidade de produtos (e,
  // de quebra, de fotos pra buscar), deixando o livreto mais enxuto e com
  // mais chance de toda foto vir certa.
  const offersComDesconto = offers.filter(
    (o) => typeof o.priceOld === "number" && o.priceOld > o.priceNew
  );

  const byCategory = new Map<CategoryKey, Offer[]>();
  for (const cat of CATEGORY_ORDER) byCategory.set(cat, []);
  for (const offer of offersComDesconto) {
    const list = byCategory.get(offer.category);
    if (list) list.push(offer);
  }

  const allImageUrls = offersComDesconto.map((o) => o.imageUrl).filter(Boolean);
  let imagesMap = new Map<string, string | null>();
  let imageStats: ImageFetchStats | null = null;
  if (includeImages) {
    const result = await fetchImagesInBatches(allImageUrls, { retries: 1 });
    imagesMap = result.map;
    imageStats = result.stats;
  }

  const qrEntries = await Promise.all(
    offersComDesconto.map(
      async (o) => [o.id, await makeQrDataUri(`${SITE_URL}/oferta/${o.id}`)] as const
    )
  );
  const qrMap = new Map(qrEntries);
  const homeQr = await makeQrDataUri(SITE_URL);
  // QR do grupo de WhatsApp — só precisa gerar uma vez, reaproveitado em
  // todo card de preenchimento que convida pro grupo (ver buildFillerPool).
  const whatsappQr = await makeQrDataUri(WHATSAPP_GROUP_URL);
  const fillerPool = buildFillerPool(homeQr, whatsappQr);
  // Contador global (não reinicia por categoria) só pra alternar qual
  // card de preenchimento aparece — assim duas categorias seguidas com
  // espaço sobrando não repetem sempre o mesmo anúncio.
  let fillerCursor = 0;

  const editionLabel = `Edição de ${new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  })} — só ofertas com desconto, preços sujeitos a alteração pelo parceiro`;

  // Grade de 6 por página (2x3) validada visualmente pro tamanho A5. Cada
  // categoria vira uma ou mais "páginas de categoria" (chunks de 6),
  // todas emendadas numa lista só — um livreto único, sem divisão em
  // partes (pedido do usuário em 2026-12-14).
  const logicalPages: LogicalPage[] = [{ kind: "cover", editionLabel, homeQr }];
  for (const cat of CATEGORY_ORDER) {
    const list = byCategory.get(cat) ?? [];
    if (list.length === 0) continue;
    for (let i = 0; i < list.length; i += 6) {
      const chunk = list.slice(i, i + 6).map((offer) => ({
        offer,
        imageDataUri: imagesMap.get(offer.imageUrl) ?? null,
        qrDataUri: qrMap.get(offer.id) as string,
      }));
      // Quando a categoria termina sem completar os 6 espaços da grade
      // (pedido do usuário em 2026-12-14: "não deixa em branco"), preenche
      // o resto da página com cards de informação/publicidade em vez de
      // deixar vazio.
      const vagas = 6 - chunk.length;
      const fillers: FillerContent[] = [];
      for (let v = 0; v < vagas; v++) {
        fillers.push(fillerPool[fillerCursor % fillerPool.length]);
        fillerCursor++;
      }
      logicalPages.push({
        kind: "category",
        category: cat,
        items: chunk,
        fillers,
        totalInCategory: list.length,
        label: "", // preenchido abaixo, depois do padding
      });
    }
  }

  // Completa até múltiplo de 4 (todo livreto saddle-stitch precisa disso).
  // O primeiro espaço de sobra vira uma contracapa de verdade (QR + marca)
  // em vez de página em branco; qualquer sobra além dessa (raro) fica em
  // branco mesmo.
  const remainder = (4 - (logicalPages.length % 4)) % 4;
  if (remainder > 0) {
    logicalPages.push({ kind: "backcover", homeQr });
    for (let i = 1; i < remainder; i++) logicalPages.push({ kind: "blank" });
  }

  const totalComConteudo = logicalPages.filter(
    (p) => p.kind === "category" || p.kind === "cover"
  ).length;
  let contador = 0;
  for (const p of logicalPages) {
    if (p.kind === "category") {
      contador += 1;
      p.label = `Página ${contador + 1} de ${totalComConteudo}`;
    }
  }

  const N = logicalPages.length;
  const sheets: { front: [LogicalPage, LogicalPage]; back: [LogicalPage, LogicalPage] }[] = [];
  for (let i = 1; i <= N / 4; i++) {
    sheets.push({
      front: sheetPages(logicalPages, i, "frente"),
      back: sheetPages(logicalPages, i, "verso"),
    });
  }

  // Pedido do usuário em 2026-12-14: separar a impressão em 2 etapas bem
  // definidas (imprimir TODAS as frentes primeiro, numa pilha só, virar a
  // pilha inteira e imprimir TODOS os versos depois), em vez de confiar
  // que a impressora dele alterna frente/verso sozinha folha por folha —
  // mais fácil de não se perder. "ambos" mantém o PDF único alternado
  // (frente, verso, frente, verso...), do jeito que já era, pra quem tem
  // impressora com duplex automático de verdade.
  const titulo =
    side === "frente"
      ? "Catálogo Clickbaixo — Livreto (PASSO 1: frentes)"
      : side === "verso"
        ? "Catálogo Clickbaixo — Livreto (PASSO 2: versos)"
        : "Catálogo Clickbaixo — Livreto";

  const doc = (
    <Document
      title={titulo}
      author="Clickbaixo"
      subject="Catálogo de ofertas (livreto pra imprimir, dobrar e grampear)"
    >
      {side === "frente" &&
        sheets.map((sheet, idx) => (
          <PhysicalSheet key={idx} left={sheet.front[0]} right={sheet.front[1]} />
        ))}
      {side === "verso" &&
        sheets.map((sheet, idx) => (
          <PhysicalSheet key={idx} left={sheet.back[0]} right={sheet.back[1]} />
        ))}
      {side === "ambos" &&
        sheets.map((sheet, idx) => (
          <React.Fragment key={idx}>
            <PhysicalSheet left={sheet.front[0]} right={sheet.front[1]} />
            <PhysicalSheet left={sheet.back[0]} right={sheet.back[1]} />
          </React.Fragment>
        ))}
    </Document>
  );

  const buffer = await renderToBuffer(doc);
  return { buffer, imageStats };
}

export interface BuildCatalogPdfResult {
  buffer: Buffer;
  imageStats: ImageFetchStats | null;
}

export async function buildCatalogPdf(
  offers: Offer[],
  {
    includeImages = true,
    format = "normal",
    bookletSide = "ambos",
  }: { includeImages?: boolean; format?: CatalogFormat; bookletSide?: BookletSide } = {}
): Promise<BuildCatalogPdfResult> {
  // Pedido do usuário em 2026-12-14: tirar o Magalu só do catálogo em PDF
  // (o site continua normal) enquanto a foto desses produtos não vier —
  // o servidor do Magalu bloqueia o pedido de imagem vindo do nosso lado
  // mesmo depois de tentar vários jeitos de Referer, e a maioria é
  // exatamente esses produtos (ver fetchImageDataUri acima). Quando as
  // fotos que faltam forem enviadas na mão (/api/admin/cache-imagem-manual)
  // dá pra tirar esse filtro.
  offers = offers.filter((o) => getPartnerName(o.affiliateUrl) !== "Magalu");

  if (format === "livreto") {
    return buildBookletPdf(offers, { includeImages, side: bookletSide });
  }
  // Agrupa por categoria, só categorias com pelo menos 1 oferta, na ordem
  // definida em CATEGORY_ORDER (mesma ordem usada no menu do site).
  const byCategory = new Map<CategoryKey, Offer[]>();
  for (const cat of CATEGORY_ORDER) byCategory.set(cat, []);
  for (const offer of offers) {
    const list = byCategory.get(offer.category);
    if (list) list.push(offer);
  }

  // Baixar a foto de cada produto é a parte mais lenta (e mais arriscada)
  // de montar o catálogo com centenas de produtos — includeImages:false
  // pula isso inteiro (vira "foto indisponível" em todo card), pra ter uma
  // versão rápida e praticamente sempre bem-sucedida como alternativa se o
  // catálogo completo com fotos estourar o tempo limite do servidor.
  const allImageUrls = offers.map((o) => o.imageUrl).filter(Boolean);
  let imagesMap = new Map<string, string | null>();
  let imageStats: ImageFetchStats | null = null;
  if (includeImages) {
    const result = await fetchImagesInBatches(allImageUrls);
    imagesMap = result.map;
    imageStats = result.stats;
  }

  // QR codes são geração local (sem rede), então fazemos todos de uma vez.
  const qrEntries = await Promise.all(
    offers.map(async (o) => [o.id, await makeQrDataUri(`${SITE_URL}/oferta/${o.id}`)] as const)
  );
  const qrMap = new Map(qrEntries);
  const homeQr = await makeQrDataUri(SITE_URL);
  // QR do grupo de WhatsApp — reaproveitado nos cards de preenchimento
  // (ver buildFillerPool) junto com o homeQr acima.
  const whatsappQr = await makeQrDataUri(WHATSAPP_GROUP_URL);
  const fillerPool = buildFillerPool(homeQr, whatsappQr);
  // Não reinicia por categoria, só pra não repetir sempre o mesmo anúncio
  // quando duas categorias seguidas sobram espaço.
  let fillerCursor = 0;

  const editionLabel = `Edição de ${new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  })} — preços sujeitos a alteração pelo parceiro a qualquer momento`;

  // Cada categoria vira uma ou mais páginas de até NORMAL_GRID_CAPACITY
  // produtos (chunk fixo, igual ao livreto) — antes disso era uma única
  // <Page> com TODOS os produtos da categoria, deixando o react-pdf
  // decidir sozinho quantas páginas físicas isso virava, e por isso não
  // dava pra saber quantas vagas sobravam na última pra preencher (pedido
  // do usuário em 2026-12-14: "não deixa esse espaço em branco").
  const sections: {
    category: CategoryKey;
    items: PreparedOffer[];
    fillers: FillerContent[];
    totalInCategory: number;
  }[] = [];
  for (const cat of CATEGORY_ORDER) {
    const list = byCategory.get(cat) ?? [];
    if (list.length === 0) continue;
    for (let i = 0; i < list.length; i += NORMAL_GRID_CAPACITY) {
      const chunk = list.slice(i, i + NORMAL_GRID_CAPACITY).map((offer) => ({
        offer,
        imageDataUri: imagesMap.get(offer.imageUrl) ?? null,
        qrDataUri: qrMap.get(offer.id) as string,
      }));
      const vagas = NORMAL_GRID_CAPACITY - chunk.length;
      const fillers: FillerContent[] = [];
      for (let v = 0; v < vagas; v++) {
        fillers.push(fillerPool[fillerCursor % fillerPool.length]);
        fillerCursor++;
      }
      sections.push({ category: cat, items: chunk, fillers, totalInCategory: list.length });
    }
  }

  const doc = (
    <Document
      title="Catálogo Clickbaixo"
      author="Clickbaixo"
      subject="Catálogo de ofertas"
    >
      <CoverPage editionLabel={editionLabel} homeQr={homeQr} format={format} />
      {sections.map((section, idx) => (
        <CategoryPage
          key={`${section.category}-${idx}`}
          category={section.category}
          items={section.items}
          fillers={section.fillers}
          totalInCategory={section.totalInCategory}
          format={format}
        />
      ))}
    </Document>
  );

  const buffer = await renderToBuffer(doc);
  return { buffer, imageStats };
}
