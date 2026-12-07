import Link from 'next/link';

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#CF5A27" />
      <path
        d="M12 17.5h12.5v6.2a5.3 5.3 0 0 1-5.3 5.3h-1.9a5.3 5.3 0 0 1-5.3-5.3v-6.2Z"
        fill="none"
        stroke="#FBF6EC"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M24.5 19.2h1.7a2.5 2.5 0 0 1 0 5h-1.7" fill="none" stroke="#FBF6EC" strokeWidth="1.9" />
      <path d="M16 13.6c0-1 1-1.4 1-2.4M20 13.6c0-1 1-1.4 1-2.4" fill="none" stroke="#FBF6EC" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display text-[1.55rem] tracking-[-0.055em] leading-none ${className}`}>
      sipcircle<span className="text-ember">.</span>
    </span>
  );
}

export function Logo({ href = '/', compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="SipCircle home">
      <LogoMark className={compact ? 'h-8 w-8' : 'h-9 w-9'} />
      <Wordmark />
    </Link>
  );
}
