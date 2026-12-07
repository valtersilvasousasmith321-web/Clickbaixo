import type { ComponentType } from "react";
import type { Offer } from "@/lib/offers";
import { getPartnerName } from "@/lib/partner-name";
import OfferCard from "@/components/OfferCard";

// Compartilhado entre a home (seções por categoria) e as páginas de
// categoria dedicadas (/categoria/[slug]) — evita duplicar o mesmo bloco
// visual (título + descrição + grade de ofertas) em dois lugares.

export function discountPercent(offer: Offer): number {
  if (!offer.priceOld || offer.priceOld <= offer.priceNew) return 0;
  return Math.round((1 - offer.priceNew / offer.priceOld) * 100);
}

// Chave de "loja" de uma oferta, usada só pra balancear visibilidade entre
// parceiros (não é exibida pro cliente). Produto próprio e marketplace
// contam como lojas separadas da Amazon/ML/AliExpress/Magalu; o resto cai
// no nome detectado pelo domínio do link de afiliado.
function storeKey(offer: Offer): string {
  if (offer.marketplaceSellerName) return `marketplace:${offer.marketplaceSellerName}`;
  if (offer.isOwnProduct) return "clickbaixo";
  return getPartnerName(offer.affiliateUrl);
}

// Uma categoria com muitos produtos cadastrados de um parceiro (ex.: 100 da
// Amazon) não pode "engolir" um parceiro com poucos produtos (ex.: 20 do
// Magalu) só por ter mais itens no catálogo — cada loja merece aparecer nas
// seções da home na mesma proporção, puxando primeiro o melhor item de cada
// uma (por padrão, por maior desconto), depois o segundo melhor de cada
// uma, e assim por diante (como distribuir cartas de um baralho por loja).
// Isso dá "peso igual" pra cada parceiro nas prévias, sem precisar de
// nenhum ajuste manual. `compare` é trocável pra balancear por outro
// critério (ex.: mais recente primeiro, usado pros itens novos reservados).
export function balanceByStore(
  items: Offer[],
  compare: (a: Offer, b: Offer) => number = (a, b) =>
    discountPercent(b) - discountPercent(a)
): Offer[] {
  const sorted = [...items].sort(compare);

  const groups = new Map<string, Offer[]>();
  for (const offer of sorted) {
    const key = storeKey(offer);
    const group = groups.get(key);
    if (group) group.push(offer);
    else groups.set(key, [offer]);
  }

  const storeKeys = [...groups.keys()];
  const result: Offer[] = [];
  for (let i = 0; result.length < sorted.length; i++) {
    for (const key of storeKeys) {
      const group = groups.get(key)!;
      if (i < group.length) result.push(group[i]);
    }
  }
  return result;
}

// A prévia da home mostra só os primeiros `previewSlots` itens de cada
// categoria (por maior desconto primeiro, já balanceado por loja via
// balanceByStore). Isso deixa ofertas sem um "preço antigo" registrado
// (comum em parceiros novos, como a AliExpress, que nem sempre informa um
// preço riscado) sempre no final da fila — um produto recém-cadastrado pode
// nunca aparecer na prévia. Essa função reserva `reserveForNew` das vagas da
// prévia pros itens mais recentes (por data de cadastro) que ainda não
// entraram por desconto, garantindo que todo produto novo passe pela home
// por um tempo, mesmo sem desconto marcado. O restante da lista (abaixo da
// prévia, usado na página da categoria) continua ordenado só pelo balanço
// por loja, sem o reforço.
export function orderWithNewArrivals(
  items: Offer[],
  previewSlots: number,
  reserveForNew: number,
  baseOrder: (items: Offer[]) => Offer[] = balanceByStore
): Offer[] {
  const byDiscount = baseOrder(items);
  if (items.length <= previewSlots || reserveForNew <= 0) return byDiscount;

  const topSlots = previewSlots - reserveForNew;
  const head = byDiscount.slice(0, topSlots);
  const headIds = new Set(head.map((o) => o.id));

  const newest = baseOrder(
    [...items.filter((o) => !headIds.has(o.id))].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  ).slice(0, reserveForNew);
  const newestIds = new Set(newest.map((o) => o.id));

  const rest = byDiscount.filter(
    (o) => !headIds.has(o.id) && !newestIds.has(o.id)
  );

  return [...head, ...newest, ...rest];
}

export function SectionHeading({
  Icon,
  title,
  count,
  id,
  colorClass,
  description,
}: {
  Icon: ComponentType<{ className?: string }>;
  title: string;
  count: number;
  id: string;
  colorClass: string;
  description?: string;
}) {
  return (
    <div id={id} className={`${colorClass} mb-5 scroll-mt-24`}>
      <div className="flex items-end justify-between">
        <div className="flex items-center gap-3">
          <span className="section-icon-colored w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white">
            <Icon className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181b] tracking-tight">
              {title}
            </h2>
            <span className="section-underline-colored block h-[3px] w-14 rounded-full mt-1" />
          </div>
        </div>
        <span className="text-[#16181b]/60 text-xs sm:text-sm font-medium">
          {count} {count === 1 ? "oferta" : "ofertas"}
        </span>
      </div>
      {description && (
        <p className="text-[#16181b]/65 text-xs sm:text-sm mt-2.5 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

export function Section({
  id,
  Icon,
  title,
  offers,
  colorClass,
  prioritizeFirst = false,
  clickCounts,
  description,
  limit,
}: {
  id: string;
  Icon: ComponentType<{ className?: string }>;
  title: string;
  offers: Offer[];
  colorClass: string;
  prioritizeFirst?: boolean;
  clickCounts: Record<string, number>;
  description?: string;
  // Quantidade máxima de cards pra renderizar nessa seção — usado na home
  // pra mostrar só uma prévia de cada categoria (o link "ver todas" leva
  // pra página da categoria com a lista completa, e a busca do site puxa o
  // catálogo inteiro via /api/offers/full, então nada fica de fato
  // escondido). O contador no topo continua mostrando o total real.
  limit?: number;
}) {
  if (offers.length === 0) return null;
  const visibleOffers = limit ? offers.slice(0, limit) : offers;
  return (
    <section data-section className={`${colorClass} section-panel mb-10`}>
      <SectionHeading
        id={id}
        Icon={Icon}
        title={title}
        count={offers.length}
        colorClass=""
        description={description}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {visibleOffers.map((offer, index) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            priority={prioritizeFirst && index < 4}
            clickCount={clickCounts[offer.id] ?? 0}
          />
        ))}
      </div>
    </section>
  );
}
