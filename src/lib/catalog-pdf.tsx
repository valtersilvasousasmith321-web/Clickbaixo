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

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 36,
    paddingHorizontal: 24,
    fontFamily: "Helvetica",
    backgroundColor: "#ffffff",
  },
  coverPage: {
    backgroundColor: INK,
    padding: 0,
  },
  coverInner: {
    flex: 1,
    justifyContent: "space-between",
    padding: 40,
  },
  coverTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  coverLogoMark: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  coverWordmark: {
    color: "#ffffff",
    fontSize: 42,
    fontFamily: "Helvetica-Bold",
    marginLeft: 14,
  },
  coverMiddle: {
    alignItems: "center",
  },
  coverTagline: {
    color: ACCENT,
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    marginBottom: 10,
    textAlign: "center",
  },
  coverSubtitle: {
    color: "#c7cad1",
    fontSize: 12,
    textAlign: "center",
    maxWidth: 360,
    lineHeight: 1.5,
  },
  coverBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  coverEdition: {
    color: "#9aa0ab",
    fontSize: 9,
    maxWidth: 300,
    lineHeight: 1.4,
  },
  coverQrBox: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
  },
  coverQrImg: {
    width: 86,
    height: 86,
  },
  coverQrCaption: {
    fontSize: 8,
    color: INK,
    marginTop: 6,
    textAlign: "center",
    maxWidth: 90,
  },
  categoryBand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 14,
  },
  categoryBandTitle: {
    color: "#ffffff",
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
  },
  categoryBandBrand: {
    color: "#ffffff",
    fontSize: 9,
    opacity: 0.85,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  card: {
    width: "48%",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  cardImageBox: {
    width: "100%",
    height: 110,
    backgroundColor: "#f4f6fb",
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  cardImage: {
    width: "100%",
    height: 110,
    objectFit: "contain",
    borderRadius: 6,
  },
  cardImagePlaceholder: {
    fontSize: 8,
    color: MUTED,
    textAlign: "center",
  },
  cardTitle: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: INK,
    marginBottom: 6,
    lineHeight: 1.3,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  priceBlock: { flexGrow: 1 },
  priceOld: {
    fontSize: 8,
    color: MUTED,
    textDecoration: "line-through",
  },
  priceNew: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#15803d",
  },
  partnerLabel: {
    fontSize: 7,
    color: MUTED,
    marginTop: 2,
  },
  qrMini: {
    width: 46,
    height: 46,
    marginLeft: 6,
  },
  qrMiniCaption: {
    fontSize: 6,
    color: MUTED,
    textAlign: "center",
    width: 46,
    marginTop: 2,
  },
  footer: {
    position: "absolute",
    bottom: 14,
    left: 24,
    right: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: MUTED,
  },
});

interface PreparedOffer {
  offer: Offer;
  imageDataUri: string | null;
  qrDataUri: string;
}

function ProductCard({ item }: { item: PreparedOffer }) {
  const { offer, imageDataUri, qrDataUri } = item;
  const discountPct =
    offer.priceOld && offer.priceOld > offer.priceNew
      ? Math.round((1 - offer.priceNew / offer.priceOld) * 100)
      : null;
  return (
    <View style={styles.card} wrap={false}>
      <View style={styles.cardImageBox}>
        {imageDataUri ? (
          // eslint-disable-next-line jsx-a11y/alt-text
          <Image src={imageDataUri} style={styles.cardImage} />
        ) : (
          <Text style={styles.cardImagePlaceholder}>Foto indisponível</Text>
        )}
      </View>
      <Text style={styles.cardTitle}>
        {offer.title.length > 70 ? `${offer.title.slice(0, 68)}…` : offer.title}
      </Text>
      <View style={styles.cardBottomRow}>
        <View style={styles.priceBlock}>
          {offer.priceOld && discountPct ? (
            <Text style={styles.priceOld}>De {formatBRL(offer.priceOld)}</Text>
          ) : null}
          <Text style={styles.priceNew}>
            {formatBRL(offer.priceNew)}
            {discountPct ? ` · -${discountPct}%` : ""}
          </Text>
          <Text style={styles.partnerLabel}>{getPartnerName(offer.affiliateUrl)}</Text>
        </View>
        <View>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={qrDataUri} style={styles.qrMini} />
          <Text style={styles.qrMiniCaption}>Escaneie p/ comprar</Text>
        </View>
      </View>
    </View>
  );
}

function CategoryPage({
  category,
  items,
  pageLabel,
}: {
  category: CategoryKey;
  items: PreparedOffer[];
  pageLabel: string;
}) {
  const color = CATEGORY_COLORS[category];
  return (
    <Page size="A4" style={styles.page}>
      <View style={[styles.categoryBand, { backgroundColor: color }]}>
        <Text style={styles.categoryBandTitle}>{CATEGORY_LABELS[category]}</Text>
        <Text style={styles.categoryBandBrand}>clickbaixo.com.br</Text>
      </View>
      <View style={styles.grid}>
        {items.map((item) => (
          <ProductCard key={item.offer.id} item={item} />
        ))}
      </View>
      <View style={styles.footer} fixed>
        <Text>Clickbaixo — catálogo de ofertas</Text>
        <Text render={() => pageLabel} />
      </View>
    </Page>
  );
}

function CoverPage({ editionLabel, homeQr }: { editionLabel: string; homeQr: string }) {
  return (
    <Page size="A4" style={[styles.page, styles.coverPage]}>
      <View style={styles.coverInner}>
        <View style={styles.coverTopRow}>
          <View style={[styles.coverLogoMark, { backgroundColor: ACCENT }]} />
          <Text style={styles.coverWordmark}>Clickbaixo</Text>
        </View>
        <View style={styles.coverMiddle}>
          <Text style={styles.coverTagline}>Catálogo de Ofertas</Text>
          <Text style={styles.coverSubtitle}>
            TVs, celulares, eletrodomésticos, pet shop e muito mais — os
            melhores preços da Amazon, Mercado Livre, AliExpress, Magalu e
            Shopee, reunidos num só lugar.
          </Text>
        </View>
        <View style={styles.coverBottomRow}>
          <Text style={styles.coverEdition}>{editionLabel}</Text>
          <View style={styles.coverQrBox}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={homeQr} style={styles.coverQrImg} />
            <Text style={styles.coverQrCaption}>
              Aponte a câmera e veja tudo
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

  // Monta as páginas manualmente (grupos de 6, sem misturar categoria).
  type PageGroup = { category: CategoryKey; items: PreparedOffer[] };
  const pageGroups: PageGroup[] = [];
  for (const cat of CATEGORY_ORDER) {
    const list = byCategory.get(cat) ?? [];
    if (list.length === 0) continue;
    for (let i = 0; i < list.length; i += 6) {
      const chunk = list.slice(i, i + 6).map((offer) => ({
        offer,
        imageDataUri: imagesMap.get(offer.imageUrl) ?? null,
        qrDataUri: qrMap.get(offer.id) as string,
      }));
      pageGroups.push({ category: cat, items: chunk });
    }
  }

  const totalPages = pageGroups.length + 1; // +1 da capa

  const doc = (
    <Document
      title="Catálogo Clickbaixo"
      author="Clickbaixo"
      subject="Catálogo de ofertas"
    >
      <CoverPage editionLabel={editionLabel} homeQr={homeQr} />
      {pageGroups.map((group, idx) => (
        <CategoryPage
          key={`${group.category}-${idx}`}
          category={group.category}
          items={group.items}
          pageLabel={`Página ${idx + 2} de ${totalPages}`}
        />
      ))}
    </Document>
  );

  return renderToBuffer(doc);
}
