"use client";

const PHONE = "5595984308025";
const DEFAULT_MESSAGE =
  "Olá! Vi uma oferta no Clickbaixo e queria tirar uma dúvida.";

export default function WhatsAppButton() {
  const href = `https://wa.me/${PHONE}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-black/30 transition-transform hover:scale-110 active:scale-95 sm:bottom-6 sm:right-6"
    >
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-75" />
      <svg
        viewBox="0 0 32 32"
        className="relative h-8 w-8 fill-white"
        aria-hidden="true"
      >
        <path d="M16.004 3C9.374 3 4 8.373 4 15.002c0 2.386.713 4.605 1.936 6.457L4 29l7.73-1.898a11.93 11.93 0 0 0 4.274.78h.004c6.63 0 12.003-5.373 12.003-12.002C28.011 8.373 22.637 3 16.004 3Zm0 21.64c-1.37 0-2.713-.358-3.89-1.036l-.279-.165-4.59 1.127 1.223-4.473-.182-.29a9.605 9.605 0 0 1-1.48-5.1c0-5.316 4.327-9.643 9.645-9.643 2.577 0 5 1.005 6.822 2.829a9.577 9.577 0 0 1 2.822 6.82c0 5.318-4.327 9.63-9.09 9.63Zm5.287-7.218c-.29-.145-1.71-.843-1.975-.939-.265-.096-.458-.145-.651.145-.192.29-.747.939-.916 1.132-.169.193-.338.217-.628.072-.29-.145-1.223-.45-2.33-1.436-.861-.768-1.443-1.716-1.612-2.006-.169-.29-.018-.447.127-.591.13-.13.29-.338.434-.507.145-.169.193-.29.29-.483.096-.193.048-.362-.024-.507-.072-.145-.651-1.57-.892-2.15-.235-.564-.474-.488-.651-.497l-.555-.01c-.193 0-.507.072-.773.362-.265.29-1.012.989-1.012 2.412s1.036 2.798 1.18 2.992c.145.193 2.04 3.113 4.942 4.366.69.298 1.228.476 1.648.609.692.22 1.322.189 1.82.115.555-.083 1.71-.699 1.951-1.374.241-.676.241-1.254.169-1.374-.072-.12-.265-.193-.555-.338Z" />
      </svg>
    </a>
  );
}
