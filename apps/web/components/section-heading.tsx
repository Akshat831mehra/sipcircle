import type { ReactNode } from 'react';

export function SectionHeading({
  eyebrow,
  title,
  copy,
  align = 'left',
  invert = false,
  action,
}: {
  eyebrow: string;
  title: ReactNode;
  copy?: string;
  align?: 'left' | 'center';
  invert?: boolean;
  action?: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-5 ${
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        <p className={`eyebrow ${invert ? 'text-paper/55' : 'text-bark/50'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${invert ? 'bg-ember' : 'bg-ember'}`} />
          {eyebrow}
        </p>
        <h2
          className={`mt-3 text-[2.3rem] leading-[1.04] tracking-[-0.04em] sm:text-[3rem] lg:text-[3.4rem] ${
            invert ? 'text-paper' : 'text-ink'
          }`}
        >
          {title}
        </h2>
        {copy ? (
          <p className={`mt-4 max-w-xl text-[0.95rem] leading-relaxed ${invert ? 'text-paper/65' : 'text-bark/65'}`}>
            {copy}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
