"use client";

import { SITE_INFO } from "@/lib/site-info";
import { WhatsAppIcon } from "@/components/icons";

const DEFAULT_MESSAGE =
  "Olá! Vi uma oferta no Clickbaixo e queria tirar uma dúvida.";

export default function WhatsAppButton() {
  const href = `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-black/30 transition-transform hover:scale-110 active:scale-95 sm:bottom-6 sm:right-6"
    >
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-75" />
      <WhatsAppIcon className="relative h-8 w-8 text-white" />
    </a>
  );
}
