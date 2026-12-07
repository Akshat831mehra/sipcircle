export function CoffeeCup({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <ellipse cx="200" cy="300" rx="132" ry="28" opacity="0.5" />
        <path d="M104 196h192v42c0 41-33 74-74 74h-44c-41 0-74-33-74-74v-42Z" />
        <ellipse cx="200" cy="196" rx="96" ry="26" />
        <ellipse cx="200" cy="196" rx="74" ry="18" opacity="0.55" />
        <path d="M296 213h12a30 30 0 0 1 0 60h-14" />
        <path d="M168 150c-10-14 10-20 0-36M200 146c-10-14 10-22 0-38M232 150c-10-14 10-20 0-36" opacity="0.65" />
      </g>
      <g fill="currentColor" opacity="0.12">
        <circle cx="180" cy="200" r="26" />
        <circle cx="212" cy="192" r="12" />
      </g>
      <g stroke="currentColor" strokeWidth="1.4" opacity="0.35">
        <path d="M140 172c8-10 20-15 34-17" fill="none" />
        <path d="M226 169c10 3 18 8 24 16" fill="none" />
      </g>
    </svg>
  );
}

export function Bean({ className = '', filled = true }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 40 56" className={className} aria-hidden="true">
      <path
        d="M20 2C9 2 2 13 2 28s7 26 18 26 18-11 18-26S31 2 20 2Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 2}
        opacity={filled ? 0.9 : 1}
      />
      <path d="M14 8c8 10 4 18 0 24s-2 12 5 18" fill="none" stroke="#FBF6EC" strokeWidth="2.2" opacity="0.7" />
    </svg>
  );
}

export function SteamMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M12 32c-5-8 5-11 0-20M30 32c-5-8 5-11 0-22M48 32c-5-8 5-11 0-20" />
    </svg>
  );
}

export function ArrowUpRight({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Star({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
      <path d="M10 1.8l2.4 5 5.5.8-4 3.9.9 5.5-4.8-2.6-4.8 2.6.9-5.5-4-3.9 5.5-.8L10 1.8Z" />
    </svg>
  );
}
