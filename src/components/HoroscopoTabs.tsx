import Link from "next/link";

// Navegação entre as 3 visões do horóscopo de um signo — além de orientar
// quem está lendo, cria link interno entre as páginas (bom pro Google
// entender que elas fazem parte do mesmo conjunto de conteúdo).
export default function HoroscopoTabs({
  slug,
  active,
}: {
  slug: string;
  active: "dia" | "semana" | "mes";
}) {
  const tabs = [
    { key: "dia", label: "Hoje", href: `/horoscopo/${slug}` },
    { key: "semana", label: "Semana", href: `/horoscopo/${slug}/semana` },
    { key: "mes", label: "Mês", href: `/horoscopo/${slug}/mes` },
  ] as const;

  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-[#16181b]/[0.04] border border-[#16181b]/10 p-1 mb-5">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={
            tab.key === active
              ? "rounded-full px-4 py-1.5 text-sm font-bold text-white bg-[var(--theme-primary)]"
              : "rounded-full px-4 py-1.5 text-sm font-semibold text-[#16181b]/65 hover:text-[#16181b]"
          }
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
