import Link from 'next/link';
import type { CafeSummary } from '@/lib/types';
import { CafeTile } from './cafe-tile';
import { ArrowUpRight, Star } from './coffee-art';
import { inr } from '@/lib/format';

export function CafeCard({ cafe, priority = false }: { cafe: CafeSummary; priority?: boolean }) {
  return (
    <Link
      href={`/cafes/${cafe.slug}`}
      className="group flex flex-col overflow-hidden rounded-[1.6rem] border border-bark/12 bg-paper transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(34,21,16,0.5)]"
    >
      <div className="p-2.5 pb-0">
        <CafeTile
          name={cafe.name}
          locality={cafe.locality}
          tone={cafe.coverUrl}
          className="aspect-[4/3] rounded-[1.25rem]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[1.35rem] leading-tight tracking-tight">{cafe.name}</h3>
            <p className="mt-1 text-[0.76rem] text-bark/60">{cafe.locality} · Jaipur</p>
          </div>
          <span className="tag shrink-0 border-bark/10 bg-cream/70">
            <Star className="h-3 w-3 text-caramel" />
            {cafe.ratingCount ? cafe.ratingAvg.toFixed(1) : 'New'}
          </span>
        </div>

        {cafe.tagline ? (
          <p className="mt-2.5 line-clamp-1 text-[0.82rem] italic text-bark/60">{cafe.tagline}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {cafe.sampleDrinks.slice(0, 2).map((drink) => (
            <span key={drink.id} className="tag border-transparent bg-cream/80 !font-medium text-bark/70">
              {drink.name}
            </span>
          ))}
          {cafe.eligibleDrinkCount > 2 ? (
            <span className="tag border-transparent bg-cream/80 !font-medium text-bark/50">
              +{cafe.eligibleDrinkCount - 2} more
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-bark/10 pt-4 mt-5">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.14em] text-bark/45">
              {cafe.eligibleDrinkCount} membership {cafe.eligibleDrinkCount === 1 ? 'drink' : 'drinks'}
            </p>
            <p className="mt-0.5 text-[0.8rem] font-semibold">
              {cafe.cheapestRetailPaise ? <>included, worth {inr(cafe.cheapestRetailPaise)}+</> : 'View menu'}
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-bark/15 transition-colors group-hover:border-espresso group-hover:bg-espresso group-hover:text-paper">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
