import Link from 'next/link';
import type { Metadata } from 'next';
import { apiGet } from '@/lib/api';
import type { Plan } from '@/lib/types';
import { inr } from '@/lib/format';
import { Faq } from '@/components/faq';
import { WaitlistForm } from '@/components/waitlist-form';
import { PlanCard } from '@/components/plan-card';
import { ArrowUpRight, CoffeeCup, Star } from '@/components/coffee-art';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Coffee memberships in Jaipur',
  description:
    'Compare SipCircle coffee memberships in Jaipur. 5, 10 or 16 speciality coffees a month, redeemable at independent cafés. Clear credits, no unlimited-coffee fiction, opt-in auto-renew.',
  alternates: { canonical: '/memberships' },
};

const FAQS = [
  {
    q: 'How do credits work?',
    a: 'Each plan includes a fixed number of coffee credits. One credit redeems one eligible coffee from a participating café’s membership menu. Your credit balance and transaction history are visible in the app at all times.',
  },
  {
    q: 'Do credits roll over?',
    a: 'No. Credits are valid for the plan period (usually 30 days) and do not roll into the next month. We show the expiry date prominently so nothing disappears by surprise.',
  },
  {
    q: 'What is not covered?',
    a: 'Food, desserts, extra drinks and premium upgrades are paid directly at the café. Your membership covers the eligible coffee items clearly marked on each café’s menu.',
  },
  {
    q: 'Can I use one credit for a friend?',
    a: 'Yes. Credits belong to your membership, not a specific drink. If your café allows it, you can redeem two eligible drinks in one visit using two credits.',
  },
  {
    q: 'How does auto-renew work?',
    a: 'Auto-renew is off by default and only switches on if you explicitly turn it on. You can turn it off any time before renewal. We never take a renewal payment silently.',
  },
  {
    q: 'What happens if I cancel?',
    a: 'Your membership stays active until the end of the cycle you already paid for, credits included. It will not renew again. See the refund and cancellation policy for full details.',
  },
];

export default async function MembershipsPage() {
  const plans = (await apiGet<Plan[]>('/plans')) ?? [];
  const sorted = [...plans].sort((a, b) => a.pricePaise - b.pricePaise);
  const cheapest = sorted[0];

  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-12 sm:pt-16">
        <div className="wrap grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <span className="eyebrow rounded-full border border-bark/15 bg-paper/70 px-3 py-1.5 text-bark/60">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Memberships · Jaipur only
            </span>
            <h1 className="mt-6 max-w-3xl text-[3.2rem] leading-[0.94] tracking-[-0.055em] sm:text-[4.4rem] lg:text-[5rem]">
              Coffee, on your <span className="italic text-clay">own terms.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-bark/65">
              A monthly pass to Jaipur’s independent coffee rooms. Pick your pace, pay once, and redeem proper
              coffee wherever the day takes you. No unlimited-coffee theatre.
            </p>
          </div>

          <div className="rounded-[1.75rem] border border-bark/12 bg-paper p-6 shadow-[0_30px_60px_-40px_rgba(34,21,16,0.5)]">
            <div className="flex items-center justify-between">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-bark/45">Membership includes</p>
              <CoffeeCup className="h-7 w-7 text-espresso/60" />
            </div>
            <ul className="mt-4 space-y-3 text-[0.86rem]">
              {[
                'Speciality coffee at every partner café',
                'A visible credit balance and full history',
                'Single-use QR redemption in seconds',
                'No auto-renew unless you opt in',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-dashed border-bark/15 pt-4 text-[0.7rem] leading-relaxed text-bark/50">
              {cheapest ? (
                <>
                  Plans start at <strong className="text-ink">{inr(cheapest.pricePaise)}/month</strong> for{' '}
                  {cheapest.credits} coffees.
                </>
              ) : (
                <>Plans are loaded live from the platform so pricing stays flexible.</>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-espresso py-20 text-paper sm:py-24" id="join">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="eyebrow text-paper/45">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> The plans
              </span>
              <h2 className="mt-3 text-[2.4rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.2rem]">
                Pick your <span className="italic text-[#E9B68C]">pace.</span>
              </h2>
            </div>
            <p className="max-w-sm text-[0.8rem] leading-relaxed text-paper/50">
              All plans run for one month. Pricing shown is illustrative preview pricing, inclusive of taxes.
              Founding pricing will be confirmed at launch.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {sorted.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} featured={i === 1} ctaHref="#waitlist" />
            ))}
            {!sorted.length ? (
              <p className="col-span-full rounded-2xl border border-paper/20 p-8 text-center text-paper/60">
                Membership plans are configured in the SipCircle admin dashboard and load live here.
              </p>
            ) : null}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-paper/15 p-5">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-paper/40">Included in your credits</p>
              <p className="mt-2 text-[0.85rem] leading-relaxed text-paper/70">
                Espresso, flat white, cappuccino, filter, pour-over, cold brew and iced coffee where the café lists
                them as membership-eligible. Every profile shows the exact list.
              </p>
            </div>
            <div className="rounded-2xl border border-paper/15 p-5">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-paper/40">Paid at the café</p>
              <p className="mt-2 text-[0.85rem] leading-relaxed text-paper/70">
                Food, desserts, extra drinks and premium upgrades such as single-origin pour-overs. Your café keeps
                that revenue — which is exactly why they like having members around.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <span className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> The arithmetic
              </span>
              <h2 className="mt-3 text-[2.3rem] leading-[1.03] tracking-[-0.045em] sm:text-[3rem]">
                Good coffee, <span className="italic text-clay">less theatre.</span>
              </h2>
              <p className="mt-5 max-w-md text-[0.94rem] leading-relaxed text-bark/65">
                A speciality flat white in Jaipur usually lands between ₹240 and ₹320. Memberships bring the
                per-coffee cost down by spreading your visits across the city — not by squeezing cafés into losses.
              </p>
              <div className="mt-6 rounded-2xl border border-bark/12 bg-paper/60 p-5">
                <Star className="h-4 w-4 text-caramel" />
                <p className="mt-2 font-display text-xl leading-snug">
                  We would rather show you the maths than sell “unlimited coffee” that no café can afford.
                </p>
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="border-b border-bark/10 bg-cream/60 px-5 py-4">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-bark/45">Compare plans</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[0.82rem]">
                  <thead>
                    <tr className="border-b border-bark/10 text-[0.62rem] uppercase tracking-[0.12em] text-bark/40">
                      <th className="px-5 py-3 font-medium"> </th>
                      {sorted.map((plan) => (
                        <th key={plan.id} className="px-5 py-3 font-semibold text-ink">{plan.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-bark/10">
                    {[
                      ['Monthly price', (p: Plan) => inr(p.pricePaise)],
                      ['Coffee credits', (p: Plan) => String(p.credits)],
                      ['Per coffee', (p: Plan) => inr(Math.round(p.pricePaise / p.credits))],
                      ['Validity', (p: Plan) => `${p.validityDays} days`],
                      ['All partner cafés', () => 'Yes'],
                      ['Auto-renew', (p: Plan) => (p.autoRenewAllowed ? 'Opt-in' : 'No')],
                    ].map(([label, fn]) => (
                      <tr key={String(label)}>
                        <td className="px-5 py-3 text-bark/55">{String(label)}</td>
                        {sorted.map((plan) => (
                          <td key={plan.id} className="px-5 py-3 font-medium">
                            {(fn as (p: Plan) => string)(plan)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-bark/10 px-5 py-3 text-[0.65rem] text-bark/45">
                Food and premium upgrades are always paid separately at the café.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-bark/10 bg-paper py-20 sm:py-24">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <span className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Member flow
              </span>
              <h2 className="mt-3 text-[2.3rem] leading-[1.03] tracking-[-0.045em] sm:text-[3rem]">
                From payment to <span className="italic text-clay">first sip.</span>
              </h2>
              <ol className="mt-8 space-y-6">
                {[
                  ['Pick a plan', 'Choose 5, 10 or 16 coffees. Pay once through the app with Razorpay.'],
                  ['Credits appear', 'Payment is verified, your membership activates and credits land instantly.'],
                  ['Find a café', 'Filter Jaipur cafés by neighbourhood or the coffee you feel like.'],
                  ['Redeem in seconds', 'Choose the drink, show the short-lived QR, staff scan. One credit gone. Done.'],
                ].map(([title, copy], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-bark/15 font-display text-sm text-ember">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="font-medium">{title}</p>
                      <p className="mt-1 text-[0.85rem] leading-relaxed text-bark/60">{copy}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <span className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Fine print, in plain English
              </span>
              <Faq className="mt-6" items={FAQS.map((f) => ({ question: f.q, answer: f.a }))} />
              <div className="mt-6 flex flex-wrap gap-3 text-[0.75rem]">
                <Link href="/legal/refunds" className="link-underline text-bark/60">Cancellation & refunds</Link>
                <Link href="/legal/terms" className="link-underline text-bark/60">Membership terms</Link>
                <Link href="/contact" className="link-underline text-bark/60">Ask a human</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" id="waitlist">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <span className="eyebrow text-bark/50">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Join the founding circle
            </span>
            <h2 className="mt-3 max-w-md text-[2.4rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.2rem]">
              Be first through <span className="italic text-clay">the door.</span>
            </h2>
            <p className="mt-5 max-w-md text-[0.94rem] leading-relaxed text-bark/65">
              Memberships open in phases as cafés are verified. Leave your number and neighbourhood — we’ll send
              one message when your side of Jaipur is ready. No auto-renew. No daily reminders.
            </p>
            <div className="mt-7 flex items-center gap-4 text-[0.72rem] text-bark/50">
              <CoffeeCup className="h-12 w-12 text-espresso/50" />
              <p>Founding members get first access and founding pricing, not fake “limited-time” pressure.</p>
            </div>
          </div>
          <div className="rounded-[1.75rem] bg-espresso p-5 sm:p-7">
            <WaitlistForm />
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          }),
        }}
      />
    </>
  );
}
