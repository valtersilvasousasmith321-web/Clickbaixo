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
  // Rena com galhada puxando o trenó com o Papai Noel sentado (corpo redondo
  // + gorro com pompom) — silhueta sólida, pensada pra ficar legível mesmo
  // pequena, cruzando a tela.
  return (
    <svg viewBox="0 0 170 72" fill="currentColor" className={className}>
      <ellipse cx="27" cy="40" rx="18" ry="10" />
      <circle cx="49" cy="27" r="7.5" />
      <path d="M46,20 L49,8 L53,19 Z" />
      <path
        d="M48,19 L41,6 M48,19 L44,2 M48,19 L50,4 M44,10 L39,6 M44,10 L41,12"
        stroke="currentColor"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M8,34 Q2,31 5,39" stroke="currentColor" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M36,48 L42,61" stroke="currentColor" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M28,49 L32,63" stroke="currentColor" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M19,49 L13,61" stroke="currentColor" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M13,47 L5,57" stroke="currentColor" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M8,36 L70,38" stroke="currentColor" strokeWidth={1.6} fill="none" />
      <path d="M68,62 Q58,60 58,50 Q58,42 68,40 Q64,46 70,50 L112,50 Q120,50 120,58 L120,62 Z" />
      <circle cx="90" cy="38" r="12" />
      <circle cx="86" cy="22" r="7" />
      <path d="M80,18 Q84,6 96,10 Q92,12 90,18 Q86,16 80,18 Z" />
      <circle cx="96" cy="10" r="2.6" />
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

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={base} className={className} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
