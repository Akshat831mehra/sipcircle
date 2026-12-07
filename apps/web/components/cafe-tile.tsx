const TONES = [
  { from: '#B4562F', to: '#8E3E25', ink: '#FBF6EC' },
  { from: '#58604A', to: '#3D4534', ink: '#FBF6EC' },
  { from: '#C98A4B', to: '#AD7136', ink: '#221510' },
  { from: '#8B5E3C', to: '#6B4529', ink: '#FBF6EC' },
  { from: '#D26939', to: '#B44F26', ink: '#FBF6EC' },
  { from: '#7C5C3E', to: '#5C422C', ink: '#FBF6EC' },
];

export function CafeTile({
  name,
  locality,
  tone,
  className = '',
  stamp = 'preview',
}: {
  name: string;
  locality: string;
  tone?: string | null;
  className?: string;
  stamp?: string | null;
}) {
  const index = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TONES.length;
  const palette = TONES[index];
  const background = tone?.startsWith('#') ? tone : palette.from;
  const ink = '#FBF6EC';
  const initials = name
    .split(/\s+/)
    .filter((w) => !['&', 'the'].includes(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(145deg, ${background} 0%, color-mix(in srgb, ${background} 72%, #221510) 100%)` }}
      role="img"
      aria-label={`Illustrated preview artwork for ${name}, ${locality}`}
    >
      <div className="absolute inset-0 grain opacity-30" />
      <div
        className="absolute -right-12 -top-14 h-56 w-56 rounded-full border"
        style={{ borderColor: `${ink}33` }}
      />
      <div
        className="absolute -right-2 -top-4 h-32 w-32 rounded-full"
        style={{ background: `${ink}0F` }}
      />
      <div
        className="absolute -bottom-20 -left-12 h-52 w-52 rounded-full border"
        style={{ borderColor: `${ink}22` }}
      />

      <div className="relative flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <span className="text-[0.55rem] font-semibold uppercase tracking-[0.22em]" style={{ color: `${ink}B3` }}>
            {locality} · Jaipur
          </span>
          {stamp ? (
            <span
              className="rounded-full border px-2 py-0.5 text-[0.5rem] font-bold uppercase tracking-[0.16em]"
              style={{ color: ink, borderColor: `${ink}55`, background: `${ink}14` }}
            >
              {stamp}
            </span>
          ) : null}
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-[2.6rem] leading-none tracking-[-0.06em]" style={{ color: ink }}>
              {initials}
            </p>
            <p className="mt-2 max-w-[13rem] font-display text-lg leading-tight tracking-tight" style={{ color: ink }}>
              {name}
            </p>
          </div>
          <svg viewBox="0 0 60 60" className="h-12 w-12 shrink-0" style={{ color: ink }} aria-hidden="true" opacity="0.7">
            <circle cx="30" cy="30" r="22" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M22 25h14v8a7 7 0 0 1-7 7 7 7 0 0 1-7-7v-8Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M36 27h3a3.5 3.5 0 0 1 0 7h-3" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M26 21c-1.5-2 1.5-3 0-5M31 21c-1.5-2 1.5-3 0-5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
