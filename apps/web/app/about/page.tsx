import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowUpRight, Bean, CoffeeCup, SteamMark } from '@/components/coffee-art';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About SipCircle — a Jaipur coffee club',
  description:
    'SipCircle is a Jaipur-first multi-café coffee membership. One monthly pass, independent cafés, honest economics and a design made for the city’s coffee regulars.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-12 sm:pt-16">
        <div className="wrap grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="eyebrow rounded-full border border-bark/15 bg-paper/70 px-3 py-1.5 text-bark/60">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> About the club
            </span>
            <h1 className="mt-6 max-w-3xl text-[3.2rem] leading-[0.94] tracking-[-0.055em] sm:text-[4.3rem]">
              A club for people who can’t pick <span className="italic text-clay">one café.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-bark/65">
              Jaipur’s coffee scene got interesting. The loyalty cards didn’t. SipCircle is a single monthly
              membership that follows you across the city’s independent cafés — so your coffee habit can stay
              curious.
            </p>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[380px]">
            <div className="absolute inset-0 rounded-full bg-clay" />
            <div className="absolute inset-[7%] rounded-full border border-paper/25" />
            <CoffeeCup className="absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 text-paper" />
            <div className="absolute -bottom-4 -right-2 rotate-6 rounded-2xl border border-bark/10 bg-paper px-4 py-3 shadow-lg">
              <p className="text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-bark/45">Since</p>
              <p className="font-display text-2xl leading-none">2026</p>
              <p className="mt-1 text-[0.6rem] text-bark/50">Jaipur, Rajasthan</p>
            </div>
            <Bean className="absolute -left-3 top-8 h-8 w-6 rotate-12 text-espresso/40" />
            <SteamMark className="absolute right-2 top-0 h-9 w-12 text-espresso/20" />
          </div>
        </div>
      </section>

      <section className="border-y border-bark/10 bg-paper py-20">
        <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="eyebrow text-bark/50">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Why a circle
            </span>
            <h2 className="mt-3 text-[2.3rem] leading-[1.02] tracking-[-0.045em] sm:text-[3rem]">
              Coffee is social. <br /><span className="italic text-clay">Loyalty shouldn’t be exclusive.</span>
            </h2>
          </div>
          <div className="space-y-5 text-[0.95rem] leading-relaxed text-bark/70">
            <p>
              The best coffee in Jaipur is spread across the city. A roastery in Malviya Nagar, a courtyard in
              Civil Lines, filter coffee near MI Road. Choosing one loyalty card means choosing one room — and
              usually abandoning the rest.
            </p>
            <p>
              We wanted the opposite: a membership that rewards wandering. Pay once a month, get a clear set of
              coffee credits, and use them wherever you feel like sitting. Your loyalty is to your own taste, not a
              stamp card.
            </p>
            <p>
              SipCircle is built Jaipur-first on purpose. One city lets us verify cafés properly, understand local
              coffee prices, and sit with owners to agree economics that actually work. Other cities can wait.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap">
          <span className="eyebrow text-bark/50">
            <span className="h-1.5 w-1.5 rounded-full bg-ember" /> What we believe
          </span>
          <h2 className="mt-3 max-w-2xl text-[2.3rem] leading-[1.02] tracking-[-0.045em] sm:text-[3rem]">
            Four rules we’re <span className="italic text-clay">not</span> flexible on.
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              ['01', 'Honest arithmetic', 'No unlimited coffee. No “free” claims that cafés subsidise. Plans show credits, per-coffee cost and expiry before you pay.'],
              ['02', 'Cafés are partners, not inventory', 'Cafés agree their payout per redemption. They keep food and extra drink revenue. No race-to-the-bottom discounting.'],
              ['03', 'Fast, secure redemption', 'The product lives or dies at the counter. A short-lived, single-use QR; atomic credit deduction; duplicate scans blocked.'],
              ['04', 'No growth theatre', 'We will not invent partnerships, reviews or member counts. Founding cafés are announced only after verification.'],
            ].map(([num, title, copy], i) => (
              <div key={num} className={`rounded-[1.5rem] border border-bark/12 p-6 sm:p-8 ${i === 0 ? 'bg-[#EADCC7]' : 'bg-paper/50'}`}>
                <span className="font-display text-sm text-ember">{num}</span>
                <h3 className="mt-7 font-display text-2xl leading-tight">{title}</h3>
                <p className="mt-2.5 text-[0.86rem] leading-relaxed text-bark/60">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-bark/10 bg-espresso py-20 text-paper">
        <div className="wrap grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="eyebrow text-paper/45">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Business model, openly
            </span>
            <h2 className="mt-3 max-w-xl text-[2.4rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.1rem]">
              Where your membership money <span className="italic text-[#E9B68C]">goes.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[0.92rem] leading-relaxed text-paper/60">
              Subscription revenue is pooled, not handed to one café. For every redemption, the café receives the
              agreed payout. SipCircle keeps the remainder to cover payment fees, taxes, operations and a modest
              margin. Cafés do not pay a fixed monthly fee.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-paper/15 bg-paper/[0.06] p-6">
            <div className="space-y-4 text-[0.82rem]">
              {[
                ['Member pays', 'Membership price'],
                ['Café receives', 'Agreed amount per redemption'],
                ['Platform keeps', 'Balance after café payouts, fees & taxes'],
                ['Café also keeps', 'Food, extras and upgrades paid at counter'],
              ].map(([label, value], i) => (
                <div key={label} className={`flex items-start justify-between gap-4 ${i === 2 ? 'border-t border-paper/15 pt-4' : ''}`}>
                  <span className="text-paper/50">{label}</span>
                  <span className="text-right font-medium text-paper/85">{value}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[0.65rem] leading-relaxed text-paper/40">
              Final plan prices, credit counts and café payout rates are configurable from the admin dashboard and
              agreed with each café. This page is not a financial promise.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <span className="eyebrow text-bark/50">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Where we are
            </span>
            <h2 className="mt-3 text-[2.3rem] leading-[1.02] tracking-[-0.045em] sm:text-[3rem]">
              Pre-launch, <span className="italic text-clay">deliberately.</span>
            </h2>
            <p className="mt-4 max-w-md text-[0.92rem] leading-relaxed text-bark/65">
              We are building the product, verifying the founding café cohort and testing redemption at the counter.
              Here is the sequence we’re following.
            </p>
          </div>
          <div className="space-y-0">
            {[
              ['Now', 'Founding café applications', '12 preview profiles across 12 neighbourhoods. Cafés being verified for the founding cohort.'],
              ['Next', 'Member app + founding memberships', 'Launch plans, QR redemption and settlements with 10–15 cafés. No city expansion.'],
              ['Later', 'Neighbourhood depth', 'More cafés per locality, member events and clearer café-level analytics.'],
              ['Much later', 'New cities', 'Only after Jaipur economics and retention are proven. We will not rush this.'],
            ].map(([when, title, copy], i) => (
              <div key={when} className="grid grid-cols-[72px_1fr] gap-4 border-t border-bark/12 py-5 last:border-b">
                <span className={`text-[0.65rem] font-semibold uppercase tracking-[0.12em] ${i === 0 ? 'text-ember' : 'text-bark/35'}`}>{when}</span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-bark/55">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-bark/10 bg-paper py-16">
        <div className="wrap flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-3xl leading-tight">Be part of the first circle.</p>
            <p className="mt-1 text-sm text-bark/55">Join the founding members or put your café on the map.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/memberships#waitlist" className="btn btn-dark">Founding membership <ArrowUpRight /></Link>
            <Link href="/partner" className="btn btn-outline">Partner your café</Link>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="wrap text-[0.7rem] text-bark/45">
          Questions? Write to <a className="link-underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>. We’re based in Jaipur.
        </div>
      </section>
    </>
  );
}
