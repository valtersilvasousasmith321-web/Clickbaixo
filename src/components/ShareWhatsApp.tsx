import { WhatsAppIcon } from "@/components/icons";

// Botão de compartilhar pronto pro WhatsApp — abre o app (ou o WhatsApp Web
// no desktop) já com o texto preenchido. Não precisa de JavaScript no
// cliente: wa.me é só um link https://wa.me/?text=... que o próprio
// WhatsApp sabe abrir, então isso roda como link estático (bom pra SEO e
// pra performance, sem virar "use client").
export default function ShareWhatsApp({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white bg-[#25D366] hover:brightness-95 transition-[filter] shadow-sm"
      }
    >
      <WhatsAppIcon className="w-4 h-4" />
      Compartilhar no WhatsApp
    </a>
  );
}
