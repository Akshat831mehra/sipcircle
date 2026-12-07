import type { ReactNode } from 'react';

export type FaqItem = { question: string; answer: ReactNode };

export function Faq({ items, className = '' }: { items: FaqItem[]; className?: string }) {
  return (
    <div className={`divide-y divide-bark/12 border-y border-bark/12 ${className}`}>
      {items.map((item, i) => (
        <details key={item.question} className="group" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
            <span className="text-[0.98rem] font-medium leading-snug">{item.question}</span>
            <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-bark/20 transition-colors group-open:border-espresso group-open:bg-espresso group-open:text-paper">
              <span className="absolute h-[1.5px] w-3 bg-current" />
              <span className="absolute h-3 w-[1.5px] bg-current transition-transform duration-200 group-open:scale-y-0" />
            </span>
          </summary>
          <div className="max-w-2xl pb-6 pr-10 text-[0.9rem] leading-relaxed text-bark/65">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
