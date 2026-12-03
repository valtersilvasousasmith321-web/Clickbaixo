import { getActiveTheme } from "@/lib/themes";
import { getOffers } from "@/lib/offers";
import OfferCard from "@/components/OfferCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const theme = getActiveTheme();
  const offers = await getOffers();

  return (
    <div className="flex-1 flex flex-col">
      <header className="px-6 py-10 text-center flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Click<span className="text-accent">baixo</span>
        </h1>
        <p className="text-white/80 font-medium">{theme.banner}</p>
      </header>

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full">
        {offers.length === 0 ? (
          <p className="text-white/50 text-center py-20">
            Nenhuma oferta no ar ainda — volte em breve.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}
      </main>

      <footer className="text-center text-white/30 text-xs py-6">
        Como Afiliado Amazon, o Clickbaixo recebe por compras qualificadas.
      </footer>
    </div>
  );
}
