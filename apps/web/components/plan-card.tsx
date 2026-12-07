import Link from 'next/link';
import type { Plan } from '@/lib/types';
import { inr } from '@/lib/format';
import { ArrowUpRight, Bean } from './coffee-art';

export function PlanCard({
  plan,
  featured = false,
  ctaHref = '/memberships#join',
  dense = false,
}: {
  plan: Plan;
  featured?: boolean;
  ctaHref?: string;
  dense?: boolean;
}) {
  return (
    <div
      className={`relative flex h-full flex-col rounded-[1.5rem] ${
        dense ? 'p-5' : 'p-6 sm:p-7'
      } ${featured ? 'bg-paper text-ink shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)]' : 'border border-paper/20 bg-paper/[0.06] text-paper'}`}
    >
      {featured ? (
        <span className="absolute -top-3 left-6 rounded-full bg-ember px-3 py-1 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-paper">
          Most loved
        </span>
      ) : null}
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-[0.62rem] font-semibold uppercase tracking-[0.18em] ${featured ? 'text-bark/45' : 'text-paper/40'}`}>
            {plan.tagline ?? 'Monthly membership'}
          </p>
          <h3 className="mt-2 font-display text-3xl">{plan.name}</h3>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-full border ${featured ? 'border-bark/15' : 'border-paper/20'}`}>
          <Bean className="h-5 w-4" />
        </span>
      </div>

      <div className="mt-7 flex items-end gap-1.5">
        <span className="font-display text-[2.9rem] leading-none tracking-[-0.05em]">{inr(plan.pricePaise)}</span>
        <span className={`pb-1 text-xs ${featured ? 'text-bark/45' : 'text-paper/45'}`}>/ month</span>
      </div>
      <p className={`mt-2 text-[0.8rem] ${featured ? 'text-bark/60' : 'text-paper/55'}`}>
        {plan.credits} coffees · {plan.validityDays} days · {inr(Math.round(plan.pricePaise / plan.credits))} per coffee
      </p>

      <ul className={`mt-6 space-y-2.5 border-t pt-5 text-[0.82rem] ${featured ? 'border-bark/10 text-bark/75' : 'border-paper/12 text-paper/70'}`}>
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <svg viewBox="0 0 16 16" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2.5 8.5 6 12l7.5-8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>

      <Link href={ctaHref} className={`btn mt-7 w-full ${featured ? 'btn-dark' : 'btn-cream'}`}>
        Choose {plan.name} <ArrowUpRight />
      </Link>
    </div>
  );
}
