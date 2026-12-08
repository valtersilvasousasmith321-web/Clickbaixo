// Esqueleto de carregamento da home. A página é renderizada no servidor a
// cada visita (dados sempre atualizados), então esse esqueleto aparece por
// uma fração de segundo enquanto os dados são buscados — melhora a sensação
// de velocidade em vez de mostrar uma tela em branco.
import { BrandMarkIcon } from "@/components/icons";

function CardSkeleton() {
  return (
    <div
      className="rounded-2xl overflow-hidden animate-pulse"
      style={{
        backgroundColor: "var(--theme-card-bg)",
        border: "1px solid var(--theme-card-border)",
      }}
    >
      <div className="aspect-square bg-white/5" />
      <div className="p-3 flex flex-col gap-2">
        <div className="h-3 w-full rounded bg-white/10" />
        <div className="h-3 w-2/3 rounded bg-white/10" />
        <div className="h-5 w-1/2 rounded bg-white/10 mt-1" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="flex-1 flex flex-col" aria-hidden="true">
      <div className="sticky top-0 z-40 site-nav">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-white text-lg shrink-0">
            <BrandMarkIcon className="w-5 h-5 shrink-0" />
            Click<span className="text-accent">baixo</span>
          </span>
        </div>
      </div>

      <div className="px-6 py-14 sm:py-20 flex flex-col items-center gap-4 animate-pulse">
        <div className="h-9 w-64 sm:w-96 rounded-full bg-white/10" />
        <div className="h-4 w-72 sm:w-96 rounded bg-white/5" />
      </div>

      <main className="flex-1 px-4 sm:px-8 pb-16 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
