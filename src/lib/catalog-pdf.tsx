// Catálogo físico em PDF — a pedido do usuário (2026-12-11): uma peça
// "bem pensada, bem bonita, que nem revista" (tipo catálogo Natura/Avon),
// com capa, seções por categoria e um QR code em cada produto que leva
// direto pra página da oferta no site (mesma ideia do link que ele manda
// no WhatsApp, só que em papel). Baixado pelo painel /admin — toda vez que
// baixa, puxa os preços/produtos atuais do Redis, então "sempre atualizado"
// sem precisar gerar/subir nada manualmente.
//
// Decisões de implementação, pra quem for mexer aqui depois:
// - @react-pdf/renderer não lê CSS nem fontes do navegador — por isso as
//   cores de categoria estão duplicadas em CATEGORY_COLORS
//   (src/lib/categories.ts) e usamos só as fontes embutidas (Helvetica),
//   sem registrar fonte externa (evita depender de buscar um arquivo de
//   fonte na hora de gerar o PDF).
// - As fotos dos produtos são de hosts externos (Amazon, Mercado Livre,
//   AliExpress, Magalu, Shopee) — baixamos cada uma com timeout curto e
//   concorrência limitada; qualquer imagem que falhar ou demorar vira um
//   quadro cinza com o nome da categoria, pra uma foto lenta/quebrada
//   nunca travar o catálogo inteiro.
// - Os produtos são agrupados por categoria e divididos em páginas de 6
//   (grade 2x3) SEMPRE dentro da mesma categoria — ou seja, montamos as
//   páginas manualmente em vez de deixar o react-pdf quebrar página
//   sozinho, assim uma página nunca mistura duas categorias.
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
import type { Offer } from "@/lib/offers";
import {
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  CATEGORY_ORDER,
  type CategoryKey,
} from "@/lib/categories";
import { getPartnerName } from "@/lib/partner-name";

const SITE_URL = "https://clickbaixo.com.br";
const INK = "#14161a";
const ACCENT = "#c2750a";
const MUTED = "#6b7280";

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ---- Imagens: baixa e converte pra data URI, com timeout curto e sem
// deixar uma imagem ruim derrubar o catálogo inteiro. ----
async function fetchImageDataUri(
  url: string,
  timeoutMs = 2200
): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ClickbaixoCatalogBot/1.0)" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "image/jpeg";
    if (!contentType.startsWith("image/")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    // Capado baixo de propósito: catálogo com +400 produtos não pode virar
    // um PDF de dezenas de MB (trava geração e estoura limite de tamanho
    // do cache no Redis) — uma foto de produto de e-commerce quase sempre
    // já é pequena; se vier grande, melhor usar o quadro "foto
    // indisponível" do que deixar o arquivo gigante.
    if (buf.length === 0 || buf.length > 350_000) return null;
    return `data:${contentType};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

// Baixa várias imagens em paralelo, em lotes (pra não abrir centenas de
// conexões de uma vez), respeitando um orçamento de tempo total — passado
// esse prazo, para de tentar baixar mais fotos e usa o quadro "foto
// indisponível" nas que faltarem, pra nunca deixar o catálogo inteiro
// travado esperando a rede de algum parceiro que está lenta.
async function fetchImagesInBatches(
  urls: string[],
  { batchSize = 40, budgetMs = 25_000 }: { batchSize?: number; budgetMs?: number } = {}
): Promise<Map<string, string | null>> {
  const result = new Map<string, string | null>();
  const unique = Array.from(new Set(urls));
  const deadline = Date.now() + budgetMs;
  for (let i = 0; i < unique.length; i += batchSize) {
    if (Date.now() >= deadline) break;
    const batch = unique.slice(i, i + batchSize);
    const settled = await Promise.all(
      batch.map((u) => fetchImageDataUri(u).then((d) => [u, d] as const))
    );
    for (const [u, d] of settled) result.set(u, d);
  }
  return result;
}

async function makeQrDataUri(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    margin: 1,
    width: 240,
    color: { dark: INK, light: "#ffffff" },
  });
}

const PAPER = "#f3f4f8";
const SAVINGS_RED = "#dc2626";

const styles = StyleSheet.create({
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

interface PreparedOffer {
  offer: Offer;
  imageDataUri: string | null;
  qrDataUri: string;
}

function ProductCard({
  item,
  color,
}: {
  item: PreparedOffer;
  color: string;
}) {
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
      <Text style={styles.cardTitle}>
        {offer.title.length > 76 ? `${offer.title.slice(0, 74)}…` : offer.title}
      </Text>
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

// Uma única <Page> por categoria — mesmo que tenha 40 produtos. O
// react-pdf quebra sozinho em quantas páginas físicas forem precisas,
// preenchendo cada uma até onde os cards cabem de verdade (em vez da
// divisão manual "de 6 em 6" que deixava folha pela metade quando o
// card real era mais alto do que a conta). A faixa colorida e o rodapé
// são `fixed`, então repetem em toda página física que essa categoria
// ocupar; cada card tem `wrap={false}` pra nunca ser cortado ao meio
// entre duas páginas.
function CategoryPage({
  category,
  items,
}: {
  category: CategoryKey;
  items: PreparedOffer[];
}) {
  const color = CATEGORY_COLORS[category];
  const total = items.length;
  return (
    <Page size="A4" style={styles.page}>
      <View style={[styles.categoryBand, { backgroundColor: color }]} fixed>
        <View style={styles.categoryBandLeft}>
          <Text style={styles.categoryBandTitle}>{CATEGORY_LABELS[category]}</Text>
          <Text style={styles.categoryBandBrand}>clickbaixo.com.br</Text>
        </View>
        <View style={styles.categoryBandCountPill}>
          <Text style={styles.categoryBandCountText}>
            {total} {total === 1 ? "oferta" : "ofertas"}
          </Text>
        </View>
      </View>
      <View style={styles.grid}>
        {items.map((item) => (
          <ProductCard key={item.offer.id} item={item} color={color} />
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

function CoverPage({ editionLabel, homeQr }: { editionLabel: string; homeQr: string }) {
  const partners = ["Amazon", "Mercado Livre", "AliExpress", "Magalu", "Shopee"];
  return (
    <Page size="A4" style={[styles.page, styles.coverPage]}>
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

export async function buildCatalogPdf(
  offers: Offer[],
  { includeImages = true }: { includeImages?: boolean } = {}
): Promise<Buffer> {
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
  const imagesMap = includeImages
    ? await fetchImagesInBatches(allImageUrls)
    : new Map<string, string | null>();

  // QR codes são geração local (sem rede), então fazemos todos de uma vez.
  const qrEntries = await Promise.all(
    offers.map(async (o) => [o.id, await makeQrDataUri(`${SITE_URL}/oferta/${o.id}`)] as const)
  );
  const qrMap = new Map(qrEntries);
  const homeQr = await makeQrDataUri(SITE_URL);

  const editionLabel = `Edição de ${new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  })} — preços sujeitos a alteração pelo parceiro a qualquer momento`;

  // Uma seção (uma <Page> em JSX) por categoria, com TODOS os produtos
  // dela — o react-pdf é quem decide em quantas páginas físicas isso vira,
  // preenchendo cada uma por completo antes de passar pra próxima.
  const sections: { category: CategoryKey; items: PreparedOffer[] }[] = [];
  for (const cat of CATEGORY_ORDER) {
    const list = byCategory.get(cat) ?? [];
    if (list.length === 0) continue;
    sections.push({
      category: cat,
      items: list.map((offer) => ({
        offer,
        imageDataUri: imagesMap.get(offer.imageUrl) ?? null,
        qrDataUri: qrMap.get(offer.id) as string,
      })),
    });
  }

  const doc = (
    <Document
      title="Catálogo Clickbaixo"
      author="Clickbaixo"
      subject="Catálogo de ofertas"
    >
      <CoverPage editionLabel={editionLabel} homeQr={homeQr} />
      {sections.map((section) => (
        <CategoryPage key={section.category} category={section.category} items={section.items} />
      ))}
    </Document>
  );

  return renderToBuffer(doc);
}
