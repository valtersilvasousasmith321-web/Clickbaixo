import { getActiveTheme } from "@/lib/themes";
import { getActiveOffers, Offer } from "@/lib/offers";
import { getApprovedProductsAsOffers } from "@/lib/marketplace";
import { getClickCounts } from "@/lib/stats";
import { SITE_INFO } from "@/lib/site-info";
import AdSlotAdsterra from "@/components/AdSlotAdsterra";
import {
  FlameIcon,
  CheckBadgeIcon,
  LockIcon,
  BoltIcon,
  ClockIcon,
  WhatsAppIcon,
  BrandMarkIcon,
} from "@/components/icons";
import { Fragment } from "react";
import Link from "next/link";
import ViewTracker from "@/components/ViewTracker";
import SearchFilter from "@/components/SearchFilter";
import SubscribeSection from "@/components/SubscribeSection";
import SiteMenu from "@/components/SiteMenu";
import MercadoPagoBanners from "@/components/MercadoPagoBanners";
import AdGridSquares from "@/components/AdGridSquares";
import AmazonProgramsSection from "@/components/AmazonProgramsSection";
import SiteFooter from "@/components/SiteFooter";
import { Section, discountPercent, orderWithNewArrivals } from "@/components/OfferSection";
import PrimeBanner from "@/components/PrimeBanner";
import RecommendedSection from "@/components/RecommendedSection";
import ActiveCollectionBanner from "@/components/ActiveCollectionBanner";
import { pickActiveCollectionWithOffers } from "@/lib/active-collection";
import { CATEGORY_LABELS, CATEGORY_CLASS, CATEGORY_ORDER, CATEGORY_DESCRIPTIONS } from "@/lib/categories";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { cookies } from "next/headers";
import { getVipAccount, getVipSessionEmail } from "@/lib/vip";
import { buildItemListJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

// Quantos cards mostrar por categoria direto na home — o catálogo só
// cresce (cada produto novo cadastrado entra numa dessas seções), então
// sem um limite aqui a home acaba renderizando TODAS as ofertas de TODAS
// as categorias de uma vez, o que deixa o carregamento cada vez mais
// pesado. O link "Ver todas as ofertas de X" mostra a lista completa da
// categoria, e a busca da home consulta o catálogo inteiro via
// /api/offers/full — então nada fica de fato inacessível, só fora da
// prévia inicial.
const HOMEPAGE_CATEGORY_PREVIEW_LIMIT = 9;

// Quantas dessas 9 vagas da prévia ficam reservadas pros produtos mais
// novos da categoria, mesmo que ainda não tenham desconto cadastrado.
const HOMEPAGE_NEW_ARRIVAL_SLOTS = 2;

// Blocos de anúncio da Adsterra — rede exclusiva do site (a Advertica foi
// removida). Gerados no painel da Adsterra para clickbaixo.com.br, formato
// "Banner", sem anúncios de conteúdo adulto.
const ADSTERRA_SCRIPT_BASE = "https://bauval.org/22/";
const ADSTERRA = {
  topDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  topMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
  midFeed: { key: "11cc98364254e7ad3808c8caa67068ad", width: 300, height: 250 },
  bottomDesktop: { key: "25ff7ca5713150f80d5c6021d2eef1b8", width: 728, height: 90 },
  bottomMobile: { key: "00be8ac5506cd4aeacb2f917b27d032e", width: 320, height: 50 },
} as const;

// Usa o helper compartilhado em @/lib/seo — cada item aponta pra URL
// canônica de verdade (/oferta/[id]), não mais pra âncora da home
// (#oferta-123), que não é uma URL própria indexável pro Google.
function buildOffersJsonLd(offers: Offer[]) {
  return buildItemListJsonLd(offers);
}

const FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "O Clickbaixo vende os produtos?",
    answer:
      "Depende da oferta. A maioria é curadoria de ofertas afiliadas da Amazon, do Mercado Livre, da AliExpress, do Magalu e da Shopee — nesse caso a compra, o pagamento e a entrega são 100% da loja parceira (conforme indicado no card). Também temos produtos próprios, vendidos direto pelo Clickbaixo, e um marketplace de vendedores terceiros verificados, com compra protegida via Pix. Cada card mostra claramente quem está vendendo.",
  },
  {
    question: "Por que o preço às vezes muda depois que eu clico?",
    answer:
      "Em ofertas afiliadas (Amazon, Mercado Livre, AliExpress, Magalu ou Shopee), o preço e a disponibilidade são definidos pela loja parceira e podem mudar a qualquer momento, inclusive logo depois que uma oferta é publicada aqui. Por isso sempre confira o valor final na página do produto antes de finalizar a compra.",
  },
  {
    question: "É seguro comprar pelos links do site?",
    answer:
      "Sim. Ofertas afiliadas levam direto pra página oficial do produto na loja parceira (Amazon, Mercado Livre, AliExpress, Magalu ou Shopee), com a mesma segurança de sempre dessas lojas. No marketplace de vendedores terceiros, o pagamento via Pix fica retido — o vendedor só recebe a parte dele depois que a entrega é confirmada pela nossa equipe.",
  },
  {
    question: "Como funciona o marketplace de vendedores terceiros?",
    answer:
      "Vendedores passam por um cadastro verificado antes de poder anunciar, e cada produto também é conferido antes de entrar no site. O comprador paga via Pix direto pra conta do Clickbaixo, e o repasse ao vendedor só acontece depois que a entrega for confirmada — uma camada extra de segurança pra proteger quem compra.",
  },
  {
    question: "O Clickbaixo ganha alguma coisa com isso?",
    answer:
      "Sim: nas ofertas afiliadas, participamos do Programa de Associados da Amazon, do Programa de Afiliados e Criadores do Mercado Livre, do Programa de Afiliados da AliExpress, do Influenciador Magalu e do Programa de Afiliados da Shopee, recebendo uma pequena comissão por compras qualificadas; no marketplace, cobramos uma comissão sobre a venda do vendedor terceiro. Em nenhum dos casos isso custa algo a mais pra você.",
  },
  {
    question: "Com que frequência novas ofertas são adicionadas?",
    answer:
      "Todos os dias. A curadoria é manual — cada oferta é conferida antes de entrar no site, por isso o ritmo pode variar, mas o catálogo é atualizado com frequência.",
  },
];

function buildFaqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export default async function Home() {
  const theme = getActiveTheme();
  const [baseOffers, marketplaceOffers] = await Promise.all([getActiveOffers(), getApprovedProductsAsOffers()]);
  const offers = [...baseOffers, ...marketplaceOffers];
  const clickCounts = await getClickCounts();

  // Assinante VIP ativo não vê anúncio — é um dos benefícios do plano.
  const cookieStore = await cookies();
  const vipEmail = await getVipSessionEmail(cookieStore.get("vip_session")?.value);
  const vipAccount = vipEmail ? await getVipAccount(vipEmail) : null;
  const isVip = vipAccount?.status === "ativo";

  // A grade usa 2 colunas no celular, 3 no tablet/notebook (telas entre
  // 640px e 1024px) e 4 no desktop grande. 8 itens enche direitinho as
  // grades de 2 e 4 colunas, mas sobra uma vaga vazia na última linha da
  // grade de 3 (8 não é múltiplo de 3) — exatamente o "espaço sobrando" no
  // computador. 12 é múltiplo de 2, 3 e 4 ao mesmo tempo, então a última
  // linha sempre fica completa nos três tamanhos de tela.
  //
  // Antes era só pelo % de desconto (ranking fixo), e o Valter reparou que
  // ficava sempre a mesma coisa — oferta nova com desconto "só" de 30-50%
  // nunca furava a fila de coisa com 60-80% de desconto. Agora são 8 vagas
  // pro maior desconto (o "imperdível" de verdade) + 4 vagas reservadas
  // pras ofertas mais recentes que tenham algum desconto, mesmo que não
  // sejam as maiores — assim o que acabou de entrar aparece.
  const comDesconto = [...offers].filter((o) => discountPercent(o) > 0);
  const TOP_DESCONTO_SLOTS = 8;
  const NOVIDADE_SLOTS = 4;
  const topDesconto = [...comDesconto]
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, TOP_DESCONTO_SLOTS);
  const topDescontoIds = new Set(topDesconto.map((o) => o.id));
  const novidades = comDesconto
    .filter((o) => !topDescontoIds.has(o.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, NOVIDADE_SLOTS);
  const destaques = [...topDesconto, ...novidades];

  // Quem já apareceu em "Promoções Imperdíveis" não repete logo abaixo na
  // sua própria categoria — senão o mesmo produto (ex.: uma TV com desconto
  // alto) aparecia duas vezes na mesma página.
  const destaqueIds = new Set(destaques.map((o) => o.id));

  const activeCollection = pickActiveCollectionWithOffers(offers);

  const byCategory = CATEGORY_ORDER.map((key) => ({
    key,
    label: CATEGORY_LABELS[key],
    Icon: CATEGORY_ICONS[key],
    colorClass: CATEGORY_CLASS[key],
    description: CATEGORY_DESCRIPTIONS[key],
    items: orderWithNewArrivals(
      offers.filter((o) => o.category === key && !destaqueIds.has(o.id)),
      HOMEPAGE_CATEGORY_PREVIEW_LIMIT,
      HOMEPAGE_NEW_ARRIVAL_SLOTS
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex-1 flex flex-col">
      {offers.length > 0 && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            // Escapa "</" pra um título de oferta nunca poder fechar a tag
            // <script> antes da hora (ex.: um título com "</script>" dentro).
            __html: JSON.stringify(buildOffersJsonLd(offers)).replace(/<\//g, "<\\/"),
          }}
        />
      )}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(FAQ_ITEMS)).replace(/<\//g, "<\\/"),
        }}
      />
      <ViewTracker />
      {/* Navbar fixa — as categorias saíram daqui (já tem a mesma lista de
          filtro logo abaixo, no SearchFilter — ficava repetido). No lugar
          entrou o menu de 3 barrinhas, que guarda o link de cadastro do
          marketplace de vendedores (e outras coisas que não precisam
          aparecer toda hora pra todo mundo). */}
      <nav className="site-nav sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </span>
          <SiteMenu />
        </div>
      </nav>

      {/* Hero */}
      <header className="hero-wrap px-6 py-14 sm:py-20 text-center flex flex-col items-center gap-4">
        <span className="hero-blob w-72 h-72 -top-10 -left-10" style={{ background: "var(--theme-primary)" }} />
        <span className="hero-blob w-80 h-80 -bottom-16 -right-10" style={{ background: "var(--theme-accent)" }} />
        <span className="hero-blob w-64 h-64 top-1/3 left-1/2 -translate-x-1/2" style={{ background: "#3b82f6", opacity: 0.18 }} />

        {/* Espaço de publicidade novo, bem no topo do hero (antes até da
            badge "Ofertas de Natal") — separado do banner que já existia
            mais abaixo (depois do hero inteiro), que continua no lugar
            de sempre. Esse aqui é só pra quem abre o site já ver uma
            publicidade antes de rolar qualquer coisa. */}
        {!isVip && (
          <div className="-mt-8 sm:-mt-12">
            <div className="hidden sm:block relative">
              <AdSlotAdsterra
                width={ADSTERRA.topDesktop.width}
                height={ADSTERRA.topDesktop.height}
                adKey={ADSTERRA.topDesktop.key}
                scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
                className="ad-slot-tight"
              />
            </div>
            <div className="sm:hidden relative">
              <AdSlotAdsterra
                width={ADSTERRA.topMobile.width}
                height={ADSTERRA.topMobile.height}
                adKey={ADSTERRA.topMobile.key}
                scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
                className="ad-slot-tight"
              />
            </div>
          </div>
        )}

        <span className="hero-badge relative text-xs sm:text-sm font-bold rounded-full px-4 py-1.5 tracking-wide inline-flex items-center gap-1.5">
          <FlameIcon className="w-3.5 h-3.5 shrink-0" />
          {theme.banner}
        </span>

        <h1 className="relative text-4xl sm:text-6xl font-black tracking-tight">
          <span className="text-white">Click</span>
          <span className="brand-gradient">baixo</span>
        </h1>

        <p className="relative text-white/70 max-w-xl text-sm sm:text-base font-medium">
          As melhores ofertas da Amazon, do Mercado Livre, da AliExpress, do Magalu, da Shopee e de vendedores verificados em TVs,
          celulares, eletrodomésticos e muito mais — curadoria manual, preços reais, direto pra
          você economizar.
        </p>

        <div className="relative flex flex-wrap items-center justify-center gap-2 mt-2">
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <CheckBadgeIcon className="w-3.5 h-3.5 text-accent" />
            Amazon, Mercado Livre, AliExpress, Magalu, Shopee e vendedores verificados
          </span>
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <LockIcon className="w-3.5 h-3.5 text-accent" />
            Compra 100% segura
          </span>
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <BoltIcon className="w-3.5 h-3.5 text-accent" />
            {offers.length} ofertas ativas agora
          </span>
          <span className="trust-chip text-xs font-semibold rounded-full pl-2.5 pr-3 py-1.5 flex items-center gap-1.5">
            <ClockIcon className="w-3.5 h-3.5 text-accent" />
            Curadoria manual, sem robô
          </span>
        </div>

        <Link
          href={isVip ? "/vip/area" : "/vip"}
          className="prime-banner-badge hero-vip-cta relative text-xs sm:text-sm font-extrabold uppercase tracking-wide rounded-full px-4 py-2 flex items-center gap-1.5"
        >
          <FlameIcon className="w-3.5 h-3.5" />
          {isVip ? "Área VIP" : "Seja VIP"}
        </Link>

        <a
          href={`https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
            "Quero receber as melhores ofertas do Clickbaixo no WhatsApp!"
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-cta relative mt-1 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-white"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          Receba as ofertas no seu WhatsApp
        </a>

        {activeCollection && (
          <ActiveCollectionBanner collection={activeCollection.info} count={activeCollection.count} />
        )}
      </header>

      {!isVip && (
        <>
          <div className="hidden sm:block">
            <AdSlotAdsterra
              width={ADSTERRA.topDesktop.width}
              height={ADSTERRA.topDesktop.height}
              adKey={ADSTERRA.topDesktop.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
            />
          </div>
          <div className="sm:hidden">
            <AdSlotAdsterra
              width={ADSTERRA.topMobile.width}
              height={ADSTERRA.topMobile.height}
              adKey={ADSTERRA.topMobile.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
            />
          </div>
        </>
      )}

      <main id="conteudo-principal" className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full">
        {offers.length > 0 && <SearchFilter clickCounts={clickCounts} />}
        {offers.length === 0 ? (
          <p className="text-[#16181b]/60 text-center py-20">
            Nenhuma oferta no ar ainda — volte em breve.
          </p>
        ) : (
          <>
            <Section
              id="promocoes"
              Icon={FlameIcon}
              title="Promoções Imperdíveis"
              offers={destaques}
              colorClass="cat-promocoes"
              prioritizeFirst
              clickCounts={clickCounts}
            />
            {/* Faixa da Adsterra entre "Promoções Imperdíveis" e "Recomendado
                para você" — o Valter pediu pra preencher esse espaço entre
                as duas vitrines em vez de deixar passar direto de uma pra
                outra sem anúncio nenhum. */}
            {!isVip && (
              <>
                <div className="hidden sm:block mb-10">
                  <AdSlotAdsterra
                    width={ADSTERRA.topDesktop.width}
                    height={ADSTERRA.topDesktop.height}
                    adKey={ADSTERRA.topDesktop.key}
                    scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topDesktop.key}`}
                  />
                </div>
                <div className="sm:hidden mb-10">
                  <AdSlotAdsterra
                    width={ADSTERRA.topMobile.width}
                    height={ADSTERRA.topMobile.height}
                    adKey={ADSTERRA.topMobile.key}
                    scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.topMobile.key}`}
                  />
                </div>
              </>
            )}
            <RecommendedSection clickCounts={clickCounts} />
            <PrimeBanner />
            {byCategory.map((group, index) => (
              <Fragment key={group.key}>
                <Section
                  id={group.key}
                  Icon={group.Icon}
                  title={group.label}
                  offers={group.items}
                  colorClass={group.colorClass}
                  clickCounts={clickCounts}
                  description={group.description}
                  limit={HOMEPAGE_CATEGORY_PREVIEW_LIMIT}
                />
                {group.items.length > HOMEPAGE_CATEGORY_PREVIEW_LIMIT && (
                  <div className="-mt-6 mb-10 flex justify-end">
                    <Link
                      href={`/categoria/${group.key}`}
                      className="text-xs sm:text-sm font-semibold text-[var(--theme-primary)] hover:underline"
                    >
                      Ver todas as ofertas de {group.label} →
                    </Link>
                  </div>
                )}
                {/* Um anúncio a cada 2 categorias (não em todas, pra não
                    virar parede de anúncio entre cada seção) — index é
                    0-based, então isso cai depois da 2ª, 4ª, 6ª categoria
                    etc. Era a cada 3, mas com a página tendo crescido pra
                    19 categorias isso deixava os anúncios espalhados
                    demais; aumentamos a frequência. */}
                {!isVip && index % 2 === 1 && (
                  <AdSlotAdsterra
                    width={ADSTERRA.midFeed.width}
                    height={ADSTERRA.midFeed.height}
                    adKey={ADSTERRA.midFeed.key}
                    scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.midFeed.key}`}
                  />
                )}
              </Fragment>
            ))}
            {!isVip && (
              <>
                <div className="hidden sm:block">
                  <AdSlotAdsterra
                    width={ADSTERRA.bottomDesktop.width}
                    height={ADSTERRA.bottomDesktop.height}
                    adKey={ADSTERRA.bottomDesktop.key}
                    scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
                  />
                </div>
                <div className="sm:hidden">
                  <AdSlotAdsterra
                    width={ADSTERRA.bottomMobile.width}
                    height={ADSTERRA.bottomMobile.height}
                    adKey={ADSTERRA.bottomMobile.key}
                    scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
                  />
                </div>
              </>
            )}
          </>
        )}
      </main>

      <SubscribeSection />
      <MercadoPagoBanners />
      {!isVip && (
        <>
          <div className="hidden sm:block">
            <AdSlotAdsterra
              width={ADSTERRA.bottomDesktop.width}
              height={ADSTERRA.bottomDesktop.height}
              adKey={ADSTERRA.bottomDesktop.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
            />
          </div>
          <div className="sm:hidden">
            <AdSlotAdsterra
              width={ADSTERRA.bottomMobile.width}
              height={ADSTERRA.bottomMobile.height}
              adKey={ADSTERRA.bottomMobile.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
            />
          </div>
          <AdGridSquares />
        </>
      )}

      <AmazonProgramsSection />

      {!isVip && (
        <>
          <div className="hidden sm:block">
            <AdSlotAdsterra
              width={ADSTERRA.bottomDesktop.width}
              height={ADSTERRA.bottomDesktop.height}
              adKey={ADSTERRA.bottomDesktop.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomDesktop.key}`}
            />
          </div>
          <div className="sm:hidden">
            <AdSlotAdsterra
              width={ADSTERRA.bottomMobile.width}
              height={ADSTERRA.bottomMobile.height}
              adKey={ADSTERRA.bottomMobile.key}
              scriptSrc={`${ADSTERRA_SCRIPT_BASE}${ADSTERRA.bottomMobile.key}`}
            />
          </div>
        </>
      )}

      <SiteFooter categories={byCategory.map((g) => g.key)} faqItems={FAQ_ITEMS} />
    </div>
  );
}
