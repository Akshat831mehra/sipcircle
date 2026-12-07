import Link from 'next/link';
import { ArrowUpRight, CoffeeCup, SteamMark } from '@/components/coffee-art';

export default function NotFound() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="eyebrow text-bark/50">
            <span className="h-1.5 w-1.5 rounded-full bg-ember" /> 404 · wrong turn
          </span>
          <h1 className="mt-4 max-w-xl text-[3.4rem] leading-[0.93] tracking-[-0.055em] sm:text-[4.6rem]">
            This cup is <span className="italic text-clay">empty.</span>
          </h1>
          <p className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-bark/65">
            The page you were looking for has moved, closed for the day, or never existed. The coffee, however, is
            still very much available.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/cafes" className="btn btn-dark">
              Explore Jaipur cafés <ArrowUpRight />
            </Link>
            <Link href="/memberships" className="btn btn-outline">
              See memberships
            </Link>
          </div>
          <p className="mt-6 text-[0.75rem] text-bark/45">
            Own a café?{' '}
            <Link href="/partner" className="link-underline">
              Read about the founding café cohort
            </Link>
            .
          </p>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[360px]">
          <div className="absolute inset-0 rounded-full bg-sand/70" />
          <div className="absolute inset-[9%] rounded-full border border-dashed border-bark/20" />
          <CoffeeCup className="absolute left-1/2 top-1/2 h-[56%] w-[56%] -translate-x-1/2 -translate-y-1/2 text-espresso/70" />
          <SteamMark className="absolute right-8 top-4 h-10 w-14 text-bark/25" />
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 rotate-[-4deg] rounded-xl border border-bark/10 bg-paper px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-bark/50 shadow-md">
            Try the menu instead
          </div>
        </div>
      </div>
    </section>
  );
}
