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

// Mesma "setinha" (cursor de clique) do ícone/favicon do site — fundo
// quadrado arredondado em degradê azul->laranja (as mesmas cores do tema
// padrão) com a setinha branca por cima. Usado do lado do nome
// "Clickbaixo" no cabeçalho/rodapé pra reforçar a marca.
export function BrandMarkIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brandMarkGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b63e0" />
          <stop offset="100%" stopColor="#d98a0a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="24" height="24" rx="6.5" fill="url(#brandMarkGrad)" />
      <path d="M7 5.2v13.6l2.9-3.3 1.9 4.4 2.1-0.9-1.9-4.4 4.2-0.5L7 5.2z" fill="#fff" />
    </svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6l12 12M18 6 6 18" />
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

export function MonitorIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16v4" />
    </svg>
  );
}

export function PlugIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2v5M15 2v5" />
      <path d="M7 7h10v4a5 5 0 0 1-10 0V7Z" />
      <path d="M12 16v3M9 19h6" />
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

export function RazorIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="3" width="10" height="12" rx="2" />
      <path d="M11.5 7h1" />
      <path d="M9 15v2.2M12 15v3M15 15v2.2" />
    </svg>
  );
}

export function FlashlightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9h6v6H4z" />
      <path d="M10 8l6-2.4v12.8L10 16" />
      <path d="M18 9.5h2M18 12h2.5M18 14.5h2" />
    </svg>
  );
}

export function SmartwatchIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="8" width="10" height="8" rx="2.5" />
      <path d="M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
      <path d="M9 16v3a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-3" />
      <path d="M17 11h1.5" />
    </svg>
  );
}

export function BackpackIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 9V6a4 4 0 0 1 8 0v3" />
      <path d="M6 9h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" />
      <path d="M9 13h6" />
      <path d="M9 9v2M15 9v2" />
    </svg>
  );
}

export function GemIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4h12l4 6-10 10L2 10Z" />
      <path d="M2 10h20" />
      <path d="M9 4l-2 6 5 10 5-10-2-6" />
    </svg>
  );
}

export function SandalIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 15c0-2 1.5-3 4-3h7c3 0 5.5 1.3 6.5 3.3.6 1.2-.3 2.7-1.7 2.7H5.5C4 18 3 16.8 3 15Z" />
      <path d="M8 12V8M8 8c0-1 .8-2 2-2M13 12V9" />
    </svg>
  );
}

export function ShirtIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 4 4 7l2 3 2-1.3V20h8V8.7L18 10l2-3-4-3-2 2h-4Z" />
    </svg>
  );
}

export function CrownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 18h16M4 18 3 8l5 4 4-6 4 6 5-4-1 10" />
    </svg>
  );
}

export function BookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 0 4 22Z" />
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    </svg>
  );
}

export function DumbbellIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 7v10" />
      <path d="M17.5 7v10" />
      <path d="M3 9.5v5" />
      <path d="M21 9.5v5" />
      <path d="M6.5 12h11" />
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

export function PawIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7" cy="8" r="1.6" />
      <circle cx="12" cy="6" r="1.6" />
      <circle cx="17" cy="8" r="1.6" />
      <circle cx="19" cy="12.5" r="1.6" />
      <path d="M12 11c-3 0-5.5 2.1-5.5 4.6 0 1.7 1.4 2.9 3 2.9.9 0 1.6-.3 2.5-.3s1.6.3 2.5.3c1.6 0 3-1.2 3-2.9 0-2.5-2.5-4.6-5.5-4.6Z" />
    </svg>
  );
}

export function GamepadIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 8h10l2.4 8.2a2 2 0 0 1-3.6 1.7L14.3 16H9.7l-1.5 1.9a2 2 0 0 1-3.6-1.7L7 8Z" />
      <path d="M8.5 11.5v3M7 13h3" />
      <circle cx="16" cy="11.3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="18" cy="13.3" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BikeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5.5" cy="17.5" r="3.2" />
      <circle cx="18.5" cy="17.5" r="3.2" />
      <path d="M5.5 17.5 10 8h5l3 4M10 8l2.5 5h6M8 6h3" />
    </svg>
  );
}

export function PencilIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20.5 5 16.3 15.6 5.7a1.8 1.8 0 0 1 2.5 0l0.2 0.2a1.8 1.8 0 0 1 0 2.5L8.7 19.5 4 20.5Z" />
      <path d="M13.8 7.5l2.7 2.7" />
    </svg>
  );
}

export function CupIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h11v6a5.5 5.5 0 0 1-11 0V8Z" />
      <path d="M16 9.5h1.5a2.3 2.3 0 0 1 0 4.6H16" />
      <path d="M4 21h13" />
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

export function ShieldCheckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 5.5V11c0 4.6 3.1 8.6 7.5 10 4.4-1.4 7.5-5.4 7.5-10V5.5L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function AlertTriangleIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.5 2.5 20h19L12 3.5Z" />
      <path d="M12 9.5v4.5" />
      <path d="M12 17.2h.01" />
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

export function CalculatorIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2.5" width="16" height="19" rx="2.2" />
      <path d="M7 6.5h10" />
      <path d="M7.3 11.3h.01M12 11.3h.01M16.7 11.3h.01M7.3 15h.01M12 15h.01M16.7 15h.01M7.3 18.6h.01M12 18.6h.01M16.7 18.6h.01" strokeWidth={2.4} />
    </svg>
  );
}

export function TargetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.8" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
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

export function CandyCaneIcon({ className }: IconProps) {
  // Bastão de doce de Natal — corpo branco em formato de "J" com listras
  // diagonais vermelhas, cores fixas (não usa currentColor) porque o doce
  // é sempre vermelho e branco, independente da cor sorteada pra partícula.
  // Contorno cinza + brilho lateral dão uma sensação de volume/verniz,
  // em vez de ficar um desenho totalmente chapado.
  return (
    <svg viewBox="0 0 24 24" className={className}>
      {/* contorno — dá profundidade ao bastão */}
      <path
        d="M14 22V10Q14 4 8 4"
        fill="none"
        stroke="#c2c7cc"
        strokeWidth={5.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* corpo branco */}
      <path
        d="M14 22V10Q14 4 8 4"
        fill="none"
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* listras vermelhas, acompanhando a curva do gancho no topo */}
      <g stroke="#e2231a" strokeWidth={2.1} strokeLinecap="round">
        <path d="M11.4 20.3 16.6 18.3" />
        <path d="M11.4 16.3 16.6 14.3" />
        <path d="M11.4 12.2 16.6 10.3" />
        <path d="M9.3 7.2 10.8 3.2" />
        <path d="M6.7 4.9 9 2.9" />
      </g>
      {/* brilho lateral — efeito de verniz/3D */}
      <path
        d="M12.6 21V11Q12.6 5.8 8.4 4.8"
        fill="none"
        stroke="#ffffff"
        strokeOpacity={0.85}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StarIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" stroke="none">
      <path d="M12 2.2 14.9 8.9 22.1 9.5 16.6 14.3 18.3 21.4 12 17.5 5.7 21.4 7.4 14.3 1.9 9.5 9.1 8.9Z" />
    </svg>
  );
}

export function SleighIcon({ className }: IconProps) {
  // Trenó de Natal — ilustração vetorial original (gradientes + duas renas),
  // num estilo "premium" com volume, sombra de contato no chão e detalhes
  // de rosto/pelagem, pra ficar bonito tanto parado quanto no efeito de
  // aparecer/subir na tela (inspirado em ilustrações realistas de trenó,
  // sem copiar nenhuma imagem específica — composição e traços próprios).
  function Reindeer({ transform }: { transform: string }) {
    return (
      <g transform={transform}>
        {/* patas traseiras (mais escuras, dão profundidade) */}
        <polygon points="32,46 40,46 44,61 38,64 34,63 30,48" fill="#4a2f1a" />
        <polygon points="24,47 31,47 33,63 27,65 23,64 20,49" fill="#4a2f1a" />
        {/* cascos */}
        <ellipse cx="38" cy="64" rx="3.4" ry="1.6" fill="#241508" />
        <ellipse cx="27" cy="65.5" rx="3.4" ry="1.6" fill="#241508" />
        {/* patas da frente */}
        <polygon points="15,47 21,47 19,62 13,64 9,62 11,49" fill="url(#sleigh-deer-leg)" />
        <polygon points="9,45 14,45 10,58 4,59 2,56 6,47" fill="url(#sleigh-deer-leg)" />
        <ellipse cx="13" cy="64" rx="3.2" ry="1.5" fill="#241508" />
        <ellipse cx="4" cy="59.5" rx="3" ry="1.4" fill="#241508" />
        {/* cauda */}
        <path d="M8,34 Q2,31 5,39" stroke="#4a2f1a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        {/* corpo — gradiente com reflexo lateral pra dar volume de verdade */}
        <ellipse cx="27" cy="40" rx="18" ry="10.5" fill="url(#sleigh-deer-body)" />
        <ellipse cx="22" cy="35" rx="9" ry="4.5" fill="#d9b98c" opacity={0.35} />
        <ellipse cx="27" cy="44" rx="13" ry="4.5" fill="#e9d2a9" opacity={0.6} />
        {/* arreio no peito (igual os trenós de verdade) */}
        <path d="M38,33 Q44,40 38,48" stroke="#9c201c" strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <circle cx="41" cy="40" r="2" fill="url(#sleigh-gold)" />
        {/* cabeça e focinho */}
        <circle cx="49" cy="27" r="7.5" fill="url(#sleigh-deer-body)" />
        <ellipse cx="55.5" cy="29.5" rx="3.6" ry="2.9" fill="#3a2414" />
        <ellipse cx="56.5" cy="29" rx="1.6" ry="1.2" fill="#6b4425" opacity={0.7} />
        {/* orelha */}
        <path d="M46,21 Q42,16 46,14 Q50,17 48,22 Z" fill="url(#sleigh-deer-body)" />
        <path d="M46,20 Q44,17 46,16" stroke="#6b4425" strokeWidth={0.9} fill="none" strokeLinecap="round" />
        {/* olho vivo, com brilho */}
        <ellipse cx="51.5" cy="23.5" rx="1.9" ry="2.3" fill="#2a1a0e" />
        <circle cx="50.9" cy="22.6" r="0.7" fill="#fff" opacity={0.9} />
        {/* nariz vermelho brilhante, estilo Rudolph */}
        <circle cx="58.6" cy="29.3" r="2.1" fill="url(#sleigh-nose)" />
        <circle cx="57.8" cy="28.4" r="0.8" fill="#ffe4df" />
        {/* galhada — mais ramificada e orgânica */}
        <path d="M46,20 L49,8 L53,19 Z" fill="#4a2f1a" />
        <path
          d="M48,19 Q46,11 41,6 M41,6 L37,3 M41,6 L37,8 M48,19 Q48,10 44,2 M44,2 L40,0 M44,2 L41,4 M48,19 Q51,11 50,4 M50,4 L53,2 M50,4 L47,2 M44,10 L39,6 M44,10 L41,13"
          stroke="#2c1d10"
          strokeWidth={1.8}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  return (
    <svg viewBox="0 0 220 100" className={className}>
      <defs>
        <radialGradient id="sleigh-deer-body" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#caa06f" />
          <stop offset="0.55" stopColor="#9a6a3c" />
          <stop offset="1" stopColor="#6b4424" />
        </radialGradient>
        <linearGradient id="sleigh-deer-leg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a34" />
          <stop offset="1" stopColor="#4a2f1a" />
        </linearGradient>
        <radialGradient id="sleigh-nose" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ff8a7a" />
          <stop offset="0.6" stopColor="#ff5a4d" />
          <stop offset="1" stopColor="#c23324" />
        </radialGradient>
        <linearGradient id="sleigh-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdeeb0" />
          <stop offset="0.5" stopColor="#f0c04a" />
          <stop offset="1" stopColor="#b9872a" />
        </linearGradient>
        <linearGradient id="sleigh-red" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef5a52" />
          <stop offset="0.5" stopColor="#c62e27" />
          <stop offset="1" stopColor="#7e1613" />
        </linearGradient>
        <radialGradient id="sleigh-coat" cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#f06a60" />
          <stop offset="0.55" stopColor="#d1352c" />
          <stop offset="1" stopColor="#8e1915" />
        </radialGradient>
        <radialGradient id="sleigh-cheek" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f2a28a" stopOpacity={0.85} />
          <stop offset="1" stopColor="#f2a28a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="sleigh-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity={0.28} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* sombra de contato no chão — ancora a cena, dá sensação de peso real */}
      <ellipse cx="128" cy="86" rx="92" ry="9" fill="url(#sleigh-shadow)" />

      {/* duas renas lado a lado, puxando o trenó — uma mais atrás/pequena
          pra dar sensação de profundidade, como numa dupla de verdade */}
      <Reindeer transform="translate(86,4) scale(-0.82,0.82)" />
      <Reindeer transform="translate(112,0) scale(-1,1)" />

      {/* rédeas com sininhos dourados */}
      <path d="M18,36 L140,40" stroke="#2c1d10" strokeWidth={1.6} fill="none" />
      <path d="M44,38 L140,41" stroke="#2c1d10" strokeWidth={1.6} fill="none" />
      {[52, 78, 104, 128].map((cx) => (
        <circle key={cx} cx={cx} cy={39.5} r={1.8} fill="url(#sleigh-gold)" />
      ))}

      {/* saco de presentes espiando atrás do trenó, com laço */}
      <circle cx="186" cy="48" r="9" fill="#2f7d4f" />
      <circle cx="192" cy="42" r="6.5" fill="#c23b3b" />
      <path d="M189,39 L195,45 M195,39 L189,45" stroke="#f6dd8c" strokeWidth={1.4} strokeLinecap="round" />
      <path d="M183,44 Q186,40 189,44 Q186,46.5 183,44 Z" fill="#f6dd8c" opacity={0.9} />

      {/* patim e caixa do trenó, com friso dourado e brasão de floco de neve */}
      <path d="M138,64 Q126,62 126,50 Q126,41 139,39 Q134,46 140,50 L182,50 L182,64 Z" fill="url(#sleigh-gold)" />
      <path d="M142,50 L182,50 Q191,50 191,58.5 L191,64 L142,64 Z" fill="url(#sleigh-red)" />
      <rect x="142" y="50" width="49" height="3" fill="#fdeeb0" />
      <path d="M142,50 Q150,43.5 161,46" stroke="#fdeeb0" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.85} />
      <g stroke="#fdeeb0" strokeWidth={1} opacity={0.75} strokeLinecap="round">
        <path d="M158,57 v8 M154,61 h8 M155,58 l6,6 M161,58 l-6,6" />
      </g>

      {/* Papai Noel — corpo com volume, cinto preto e fivela dourada */}
      <circle cx="160" cy="41" r="12.8" fill="url(#sleigh-coat)" />
      <rect x="149" y="39.5" width="22" height="4" rx="1" fill="#241a16" />
      <rect x="157.5" y="39.8" width="5" height="3.4" rx="0.8" fill="url(#sleigh-gold)" />
      <path d="M147,47 Q160,54 173,47" stroke="#f7f3ea" strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <path
        d="M148,47 q1.8,2 3.6,0 q1.8,2 3.6,0 q1.8,2 3.6,0 q1.8,2 3.6,0 q1.8,2 3.6,0 q1.8,2 3.6,0 q1.8,2 3.6,0"
        stroke="#e4ddd0"
        strokeWidth={0.8}
        fill="none"
        opacity={0.6}
      />

      {/* rosto: pele com volume, bochechas rosadas, sobrancelhas e olhos vivos */}
      <circle cx="156" cy="23" r="7.4" fill="#f4cda4" />
      <ellipse cx="159.5" cy="20.5" rx="4.5" ry="3.5" fill="#fff" opacity={0.18} />
      <circle cx="160.5" cy="25.5" r="3.4" fill="url(#sleigh-cheek)" />
      <circle cx="151.5" cy="25.5" r="3.4" fill="url(#sleigh-cheek)" />
      <path d="M150.5,19.5 Q153,17.3 155.5,19" stroke="#f7f3ea" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <path d="M159,19 Q161.5,17.3 164,19.5" stroke="#f7f3ea" strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <circle cx="153" cy="21.6" r="1" fill="#241a16" />
      <circle cx="161.3" cy="21.6" r="1" fill="#241a16" />
      {/* bigode e barba, com leve ondulação ao invés de blob liso */}
      <path d="M150,24 Q153,22.3 156,24.4 Q159,22.3 162,24 Q162,30.5 156,31.5 Q150,30.5 150,24 Z" fill="#f7f3ea" />
      <path d="M150.5,25 Q153,27.5 156,26 Q159,27.5 161.5,25" stroke="#e4ddd0" strokeWidth={0.9} fill="none" opacity={0.7} />
      {/* gorro — vermelho com volume e pompom/barra de pele felpuda */}
      <path d="M150,19 Q154,5.5 168,11 Q160,12 158,19 Z" fill="url(#sleigh-red)" />
      <path d="M163,8 Q166,6 169,9" stroke="#f0877e" strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.6} />
      <path
        d="M149,20 q1.6,-2.2 3.2,0 q1.6,-2.2 3.2,0 q1.6,-2.2 3.2,0 q1.6,-2.2 3.2,0"
        stroke="#f7f3ea"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="168" cy="11" r="3.2" fill="#f7f3ea" />
      <circle cx="167" cy="10" r="1" fill="#fff" opacity={0.8} />

      {/* luva segurando a rédea, pra fechar a pose */}
      <ellipse cx="147" cy="41" rx="3.2" ry="2.6" fill="#f7f3ea" />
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

export function GiftIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="9" width="18" height="4" rx="1" />
      <rect x="5" y="13" width="14" height="8" rx="1" />
      <path d="M12 9v12M12 9C10.5 9 8.5 7.8 8.5 6a2 2 0 0 1 3.6-1.2C12.6 5.6 12 9 12 9ZM12 9c1.5 0 3.5-1.2 3.5-3a2 2 0 0 0-3.6-1.2C11.4 5.6 12 9 12 9Z" />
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

// Círculo com "play" — usado nos botõezinhos de canal do Prime Video
// Channels (STARZPLAY, Paramount+ etc.), um ícone genérico de "assistir",
// sem logo de nenhuma marca específica.
export function PlayCircleIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor" stroke="none" />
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
