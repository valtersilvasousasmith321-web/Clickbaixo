// Ícones de linha (outline), minimalistas, sem dependência externa.
// currentColor segue a cor de texto do elemento pai — compõe com qualquer tema.

type IconProps = { className?: string };

const base = "none" as const;

export function FlameIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2c1.2 2.6-1.1 4.1-1.1 6.4 0 1.1.9 2 2 2 1.4 0 2.3-1.3 2.1-2.7C17.6 9.6 19 12.2 19 14.5 19 18.6 15.9 22 12 22s-7-3.4-7-7.5c0-3.4 2.1-5.8 3.6-7.6C9.7 5.4 10.8 3.7 12 2Z" />
    </svg>
  );
}

export function ShareIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="2.6" />
      <circle cx="6" cy="12" r="2.6" />
      <circle cx="18" cy="19" r="2.6" />
      <path d="M8.3 10.7 15.7 6.8M8.3 13.3l7.4 3.9" />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function TvIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="12" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

export function SmartphoneIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="2" width="12" height="20" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </svg>
  );
}

export function NotebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="11" rx="1.5" />
      <path d="M2 18.5h20l-1.6-3.5H3.6L2 18.5Z" />
    </svg>
  );
}

export function ApplianceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <circle cx="12" cy="14" r="4.2" />
      <path d="M8 6h.01M12 6h.01" />
    </svg>
  );
}

export function BedIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" />
      <path d="M3 18v2M21 18v2M3 13h18" />
      <path d="M6 13V9a2 2 0 0 1 2-2h3" />
    </svg>
  );
}

export function BagIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 7h12l1 13H5L6 7Z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

export function CheckBadgeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 12 2 2 4-4" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function BoltIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} stroke="none">
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
    </svg>
  );
}

export function SnowflakeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
      <path d="M12 2v20M4.2 7l15.6 10M4.2 17l15.6-10" />
      <path d="M12 2l-2 2m2-2 2 2M12 22l-2-2m2 2 2-2M4.2 7l2.7.4M4.2 7l.7-2.6M19.8 7l-2.7.4M19.8 7l-.7-2.6M4.2 17l2.7-.4M4.2 17l.7 2.6M19.8 17l-2.7-.4M19.8 17l-.7 2.6" />
    </svg>
  );
}

export function OrnamentIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M10.3 2.5h3.4l.6 2.4h-4.6z" fill="currentColor" opacity={0.8} />
      <circle cx="12" cy="13.5" r="7.2" fill="currentColor" />
      <path d="M6.3 10.8a7.2 7.2 0 0 1 11.4 0" stroke="rgba(255,255,255,.55)" strokeWidth={1.3} fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SleighIcon({ className }: IconProps) {
  // Trenó de Natal — ilustração vetorial original (gradientes + duas renas),
  // num estilo "flat premium" com um pouco de volume e brilho, pra ficar
  // bonito tanto parado quanto no efeito de aparecer/subir na tela.
  function Reindeer({ transform }: { transform: string }) {
    return (
      <g transform={transform}>
        {/* patas traseiras (mais escuras, dão profundidade) */}
        <polygon points="32,46 40,46 44,61 38,64 34,63 30,48" fill="#5c3a21" />
        <polygon points="24,47 31,47 33,63 27,65 23,64 20,49" fill="#5c3a21" />
        {/* patas da frente */}
        <polygon points="15,47 21,47 19,62 13,64 9,62 11,49" fill="url(#sleigh-deer-leg)" />
        <polygon points="9,45 14,45 10,58 4,59 2,56 6,47" fill="url(#sleigh-deer-leg)" />
        {/* cauda */}
        <path d="M8,34 Q2,31 5,39" stroke="#5c3a21" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        {/* corpo e cabeça */}
        <ellipse cx="27" cy="40" rx="18" ry="10.5" fill="url(#sleigh-deer-body)" />
        <ellipse cx="27" cy="44" rx="13" ry="4.5" fill="#d9b98c" opacity={0.55} />
        <circle cx="49" cy="27" r="7.5" fill="url(#sleigh-deer-body)" />
        <ellipse cx="55.5" cy="29.5" rx="3.2" ry="2.6" fill="#5c3a21" />
        {/* nariz vermelho brilhante, estilo Rudolph */}
        <circle cx="58.3" cy="29.3" r="2" fill="#ff5a4d" />
        <circle cx="57.6" cy="28.6" r="0.7" fill="#ffd9d4" />
        <path d="M46,20 L49,8 L53,19 Z" fill="#5c3a21" />
        {/* galhada */}
        <path
          d="M48,19 L41,6 M48,19 L44,2 M48,19 L50,4 M44,10 L39,6 M44,10 L41,12"
          stroke="#3c2a1a"
          strokeWidth={2.1}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <svg viewBox="0 0 220 96" className={className}>
      <defs>
        <linearGradient id="sleigh-deer-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b98a5c" />
          <stop offset="1" stopColor="#7a4d2a" />
        </linearGradient>
        <linearGradient id="sleigh-deer-leg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a34" />
          <stop offset="1" stopColor="#5c3a21" />
        </linearGradient>
        <linearGradient id="sleigh-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dd8c" />
          <stop offset="1" stopColor="#c99a2e" />
        </linearGradient>
        <linearGradient id="sleigh-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2473f" />
          <stop offset="1" stopColor="#9c201c" />
        </linearGradient>
        <linearGradient id="sleigh-coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e85950" />
          <stop offset="1" stopColor="#ab201c" />
        </linearGradient>
      </defs>

      {/* duas renas lado a lado, puxando o trenó — uma mais atrás/pequena
          pra dar sensação de profundidade, como numa dupla de verdade */}
      <Reindeer transform="translate(86,4) scale(-0.82,0.82)" />
      <Reindeer transform="translate(112,0) scale(-1,1)" />

      {/* rédeas com sininhos dourados */}
      <path d="M18,36 L140,40" stroke="#3c2a1a" strokeWidth={1.6} fill="none" />
      <path d="M44,38 L140,41" stroke="#3c2a1a" strokeWidth={1.6} fill="none" />
      {[52, 78, 104, 128].map((cx) => (
        <circle key={cx} cx={cx} cy={39.5} r={1.8} fill="url(#sleigh-gold)" />
      ))}

      {/* saco de presentes espiando atrás do trenó */}
      <circle cx="186" cy="48" r="9" fill="#2f7d4f" />
      <circle cx="192" cy="42" r="6.5" fill="#c23b3b" />
      <path d="M189,39 L195,45 M195,39 L189,45" stroke="#f6dd8c" strokeWidth={1.4} strokeLinecap="round" />

      {/* patim e caixa do trenó */}
      <path d="M138,62 Q128,60 128,50 Q128,42 138,40 Q134,46 140,50 L182,50 L182,62 Z" fill="url(#sleigh-gold)" />
      <path d="M142,50 L182,50 Q190,50 190,58 L190,62 L142,62 Z" fill="url(#sleigh-red)" />
      <rect x="142" y="50" width="48" height="3" fill="#f6dd8c" />
      <path d="M142,50 Q150,44 160,46" stroke="#f6dd8c" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />

      {/* Papai Noel */}
      <circle cx="160" cy="40" r="12.5" fill="url(#sleigh-coat)" />
      <rect x="149.5" y="40" width="21" height="3.6" fill="#2b2b2b" />
      <circle cx="160" cy="41.8" r="1.7" fill="#f6dd8c" />
      <path d="M148,46.5 Q160,53 172,46.5" stroke="#f5f1e8" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <circle cx="156" cy="23" r="7.2" fill="#f2c9a0" />
      <ellipse cx="166" cy="25" rx="2.4" ry="1.8" fill="#e8a888" opacity={0.7} />
      <path d="M150,24 Q156,33.5 162,24 Q162,30.5 156,31.5 Q150,30.5 150,24 Z" fill="#f5f1e8" />
      <path d="M150,19 Q154,5.5 168,11 Q160,12 158,19 Z" fill="url(#sleigh-red)" />
      <path d="M149,20 Q156,16 160,19" stroke="#f5f1e8" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx="168" cy="11" r="3" fill="#f5f1e8" />
    </svg>
  );
}

export function HeartIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2 4.8 5.6 4.1 8 3.6 10.3 4.8 12 7c1.7-2.2 4-3.4 6.4-2.9 3.6.7 5.2 4.3 3.6 7.6C19.5 16.4 12 21 12 21Z" />
    </svg>
  );
}

export function MaskIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 8c2-2.5 5-2.8 7 0 1-1.6 4.5-1.6 5 0 2-2.8 5-2.5 7 0 .8 4-2.5 9-9.5 9S1.7 12 2.5 8Z" />
      <circle cx="7.5" cy="9" r="1" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="9" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SparkleIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2l1.8 5.6L19.4 9l-5.6 1.8L12 16l-1.8-5.2L4.6 9l5.6-1.4z" />
    </svg>
  );
}

export function EggIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2C7.5 2 4 9.5 4 15a8 8 0 0 0 16 0c0-5.5-3.5-13-8-13Z" />
      <path d="M6.2 13.5c2-1 3.6-1 5.8 0s3.8 1 5.8 0" stroke="rgba(255,255,255,.5)" strokeWidth={1.2} fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor">
      <path d="M16.004 3C9.374 3 4 8.373 4 15.002c0 2.386.713 4.605 1.936 6.457L4 29l7.73-1.898a11.93 11.93 0 0 0 4.274.78h.004c6.63 0 12.003-5.373 12.003-12.002C28.011 8.373 22.637 3 16.004 3Zm0 21.64c-1.37 0-2.713-.358-3.89-1.036l-.279-.165-4.59 1.127 1.223-4.473-.182-.29a9.605 9.605 0 0 1-1.48-5.1c0-5.316 4.327-9.643 9.645-9.643 2.577 0 5 1.005 6.822 2.829a9.577 9.577 0 0 1 2.822 6.82c0 5.318-4.327 9.63-9.09 9.63Zm5.287-7.218c-.29-.145-1.71-.843-1.975-.939-.265-.096-.458-.145-.651.145-.192.29-.747.939-.916 1.132-.169.193-.338.217-.628.072-.29-.145-1.223-.45-2.33-1.436-.861-.768-1.443-1.716-1.612-2.006-.169-.29-.018-.447.127-.591.13-.13.29-.338.434-.507.145-.169.193-.29.29-.483.096-.193.048-.362-.024-.507-.072-.145-.651-1.57-.892-2.15-.235-.564-.474-.488-.651-.497l-.555-.01c-.193 0-.507.072-.773.362-.265.29-1.012.989-1.012 2.412s1.036 2.798 1.18 2.992c.145.193 2.04 3.113 4.942 4.366.69.298 1.228.476 1.648.609.692.22 1.322.189 1.82.115.555-.083 1.71-.699 1.951-1.374.241-.676.241-1.254.169-1.374-.072-.12-.265-.193-.555-.338Z" />
    </svg>
  );
}

export function ClockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
