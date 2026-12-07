import Link from 'next/link';
import type { Metadata } from 'next';
import { apiGet } from '@/lib/api';
import type { CafeSummary, HomePayload, Plan } from '@/lib/types';
import { inr } from '@/lib/format';
import { HOME_MARQUEE, JAIPUR_LOCALITIES, SITE } from '@/lib/site';
import { CoffeeCup, Bean, ArrowUpRight, Star, SteamMark } from '@/components/coffee-art';
import { MemberCard } from '@/components/member-card';
import { Marquee } from '@/components/marquee';
import { Reveal } from '@/components/reveal';
import { SectionHeading } from '@/components/section-heading';
import { CafeCard } from '@/components/cafe-card';
import { Faq } from '@/components/faq';
import { WaitlistForm } from '@/components/waitlist-form';
import { PlanCard } from '@/components/plan-card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Jaipur’s multi-café coffee membership',
  description:
    'One membership. Multiple cafés. Endless coffee discoveries. SipCircle gives Jaipur one monthly pass for speciality coffee across the city’s independent cafés.',
  alternates: { canonical: '/' },
};

const FAQS = [
  {
    q: 'What exactly do I get every month?',
    a: 'A monthly membership with a set number of coffee credits — 5, 10 or 16 depending on your plan. Each credit redeems one eligible speciality coffee at any participating café. Food, extra drinks and premium upgrades are paid separately at the café.',
  },
  {
    q: 'Is this unlimited coffee?',
    a: 'No, and we will never pretend it is. Each plan has a clear number of credits and a 30-day validity. Credits reset each cycle and do not roll over.',
  },
  {
    q: 'Which cafés can I use it at?',
    a: 'We are onboarding 10–15 independent Jaipur cafés for launch across C-Scheme, Malviya Nagar, Vaishali Nagar, Raja Park, Civil Lines and more. The cafés shown on this site right now are clearly-labelled preview profiles, not signed partnerships.',
  },
  {
    q: 'How does redemption work?',
    a: 'Open your membership, choose an eligible drink at the café, and tap redeem. You get a secure, single-use QR that expires in about two minutes. Staff scan it, the server validates your membership and deducts one credit atomically. No screenshots, no double dips.',
  },
  {
    q: 'Do I have to auto-renew?',
    a: 'Never without consent. You can switch auto-renew on yourself, and turn it off any time. If you cancel, your membership stays active until the end of the paid cycle — credits included.',
  },
  {
    q: 'What do cafés get out of it?',
    a: 'A performance-based partnership, not a fixed fee. Cafés earn an agreed payout for every redeemed coffee, plus the food and extra drinks members buy. Settlements are itemised in café reporting.',
  },
];

export default async function HomePage() {
  const home = await apiGet<HomePayload>('/home');
  const featured = home?.featured ?? [];
  const trending = home?.trending ?? [];
  const newest = home?.newest ?? [];
  const plans = home?.plans ?? [];
  const localities = home?.localities ?? [];
  const heroPlans = plans.length ? plans : [];
  const editorialCafes: CafeSummary[] = [...featured, ...trending, ...newest]
    .filter((cafe, index, all) => all.findIndex((c) => c.id === cafe.id) === index)
    .slice(0, 6);

  const explorer = heroPlans.find((p) => p.slug === 'explorer') ?? heroPlans[1] ?? heroPlans[0];
  const fromPlan = [...heroPlans].sort((a, b) => a.pricePaise - b.pricePaise)[0];

  return (
    <>
      <section className="relative overflow-hidden pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-20">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-ember/5 blur-3xl" />
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6">
          <div className="animate-rise">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow rounded-full border border-bark/15 bg-paper/70 px-3 py-1.5 text-bark/65">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ember" />
                Jaipur only · founding memberships
              </span>
            </div>

            <h1 className="mt-6 text-[3.35rem] leading-[0.92] tracking-[-0.055em] sm:text-[4.6rem] lg:text-[5.15rem]">
              Jaipur, meet <br />
              your new <span className="relative inline-block italic text-clay">coffee
                <svg viewBox="0 0 200 12" className="absolute -bottom-1 left-0 h-2.5 w-full text-ember/70" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 8c34-5 66-6 98-4s62 3 98-1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span> <span className="italic text-clay">addiction.</span>
            </h1>

            <p className="mt-6 max-w-lg text-[1rem] leading-relaxed text-bark/70 sm:text-[1.08rem]">
              One membership. Multiple cafés. Endless coffee discoveries. Pay once a month, then redeem
              proper coffee at independent cafés across Jaipur.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/memberships" className="btn btn-dark">
                Explore memberships <ArrowUpRight />
              </Link>
              <Link href="/partner" className="btn btn-outline">
                Partner with us
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-6 border-t border-bark/12 pt-6">
              <HeroStat value={String(home?.stats.cafeCount || 12)} label="preview cafés" />
              <span className="h-8 w-px bg-bark/15" />
              <HeroStat value={String(localities.length || 9)} label="Jaipur neighbourhoods" />
              <span className="h-8 w-px bg-bark/15" />
              <HeroStat value="1" label="city, for now" />
            </div>
            <p className="mt-3 max-w-md text-[0.66rem] leading-relaxed text-bark/40">
              Preview environment: café profiles are illustrative seed data while founding cafés are verified.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] animate-rise [animation-delay:120ms]">
            <div className="relative aspect-square">
              <div className="absolute inset-[4%] rounded-full bg-[#CF5A27]" />
              <div className="absolute inset-[0%] rounded-full border border-dashed border-bark/25" />
              <div className="absolute inset-[10%] rounded-full border border-paper/25" />
              <div className="absolute inset-[15%] rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(251,246,236,0.24),transparent_60%)]" />

              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-spin-slow text-paper/70" aria-hidden="true">
                <defs>
                  <path id="heroCircle" d="M100,100 m-92,0 a92,92 0 1,1 184,0 a92,92 0 1,1 -184,0" />
                </defs>
                <text fontSize="5.4" letterSpacing="3.1" fill="currentColor">
                  <textPath href="#heroCircle">
                    ONE MEMBERSHIP · MULTIPLE CAFÉS · ONE JAIPUR · SIP SLOWLY ·
                  </textPath>
                </text>
              </svg>

              <CoffeeCup className="absolute left-1/2 top-[47%] h-[58%] w-[58%] -translate-x-1/2 -translate-y-1/2 text-paper drop-shadow-[0_20px_40px_rgba(34,21,16,0.25)]" />

              <div className="absolute -left-2 bottom-2 origin-bottom-left scale-[0.78] sm:scale-90 lg:-left-6 lg:scale-100">
                <MemberCard
                  plan={explorer?.name ?? 'Explorer'}
                  credits={explorer ? Math.max(2, Math.round(explorer.credits * 0.7)) : 7}
                  className="animate-float"
                />
              </div>

              {fromPlan ? (
                <div className="absolute right-0 top-8 rotate-6 rounded-2xl border border-bark/10 bg-paper px-4 py-3 shadow-[0_20px_40px_-20px_rgba(34,21,16,0.5)] sm:right-2">
                  <p className="text-[0.55rem] font-semibold uppercase tracking-[0.18em] text-bark/45">From</p>
                  <p className="mt-1 font-display text-2xl leading-none">
                    {inr(fromPlan.pricePaise)}
                    <span className="text-xs text-bark/45">/mo</span>
                  </p>
                  <p className="mt-1 text-[0.58rem] font-medium text-bark/55">{fromPlan.credits} coffees · 30 days</p>
                </div>
              ) : null}

              <div className="absolute bottom-[12%] right-[4%] flex h-24 w-24 rotate-[-8deg] items-center justify-center rounded-full bg-paper text-center shadow-lg">
                <div>
                  <p className="font-display text-2xl leading-none">10+</p>
                  <p className="mt-1 px-3 text-[0.5rem] font-semibold uppercase leading-tight tracking-[0.12em] text-bark/50">
                    coffees a month
                  </p>
                </div>
              </div>
            </div>

            <Bean className="absolute -left-6 top-10 h-10 w-7 rotate-12 text-caramel/70" />
            <Bean className="absolute -right-3 bottom-24 h-7 w-5 rotate-[-22deg] text-bark/40" />
            <SteamMark className="absolute right-6 top-0 h-8 w-12 text-bark/25" />
          </div>
        </div>
      </section>

      <Marquee items={HOME_MARQUEE} />

      <section id="how-it-works" className="scroll-mt-24 bg-paper py-20 sm:py-24">
        <div className="wrap">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title={
                <>
                  Three taps between you
                  <br />
                  and a very good coffee.
                </>
              }
              copy="No punch cards. No “is this valid here?” No choosing one café forever. Just a clean monthly rhythm."
              action={
                <Link href="/memberships" className="btn btn-dark">
                  See plans <ArrowUpRight />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                n: '01',
                title: 'Pick your pace',
                copy: '5, 10 or 16 coffees a month. Pay once. Credits land in your wallet the moment payment clears.',
                art: (
                  <div className="flex items-end gap-1.5">
                    {[26, 40, 54, 68].map((h, i) => (
                      <span key={i} className="w-3 rounded-t-sm bg-espresso/80" style={{ height: h }} />
                    ))}
                    <span className="ml-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-bark/45">Credits</span>
                  </div>
                ),
              },
              {
                n: '02',
                title: 'Find your Jaipur',
                copy: 'Search by neighbourhood or drink. Every café profile shows exactly what’s included before you go.',
                art: (
                  <div className="flex gap-1.5">
                    {['C-Scheme', 'Raja Park', '+7'].map((l) => (
                      <span key={l} className="tag border-bark/15 bg-cream">{l}</span>
                    ))}
                  </div>
                ),
              },
              {
                n: '03',
                title: 'Scan. Sip. Done.',
                copy: 'Choose your drink, show the single-use QR. Staff scan, the server checks everything, one credit goes.',
                art: (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-espresso/15 bg-cream">
                    <svg viewBox="0 0 32 32" className="h-9 w-9 text-espresso" aria-hidden="true">
                      <path d="M3 3h8v8H3zM21 3h8v8h-8zM3 21h8v8H3z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                      <path d="M16 16h4v4h-4zM24 16h5v5h-5zM16 24h5v5h-5z" fill="currentColor" />
                    </svg>
                  </div>
                ),
              },
            ].map((step, i) => (
              <Reveal key={step.n} delay={i * 80}>
                <div className="flex h-full flex-col rounded-[1.5rem] border border-bark/12 bg-cream/60 p-6">
                  <div className="flex items-start justify-between">
                    <p className="font-display text-sm text-ember">{step.n}</p>
                    <div className="h-16 opacity-80">{step.art}</div>
                  </div>
                  <h3 className="mt-8 font-display text-[1.55rem] leading-tight">{step.title}</h3>
                  <p className="mt-2.5 text-[0.86rem] leading-relaxed text-bark/60">{step.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="wrap">
          <Reveal>
            <SectionHeading
              eyebrow="Explore Jaipur"
              title={
                <>
                  One city. {' '}
                  <span className="italic text-clay">So many</span> good rooms.
                </>
              }
              copy="From C-Scheme work mornings to Raja Park evening filter coffee. These are preview profiles while we verify our founding cafés."
              action={
                <Link href="/cafes" className="btn btn-outline">
                  All cafés <ArrowUpRight />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-8 flex flex-wrap gap-2">
            {JAIPUR_LOCALITIES.slice(0, 9).map((locality) => (
              <Link key={locality} href={`/cafes?locality=${encodeURIComponent(locality)}`} className="tag bg-paper hover:border-espresso">
                {locality}
                {localities.find((l) => l.locality === locality) ? (
                  <span className="text-bark/40">{localities.find((l) => l.locality === locality)?.cafeCount}</span>
                ) : null}
              </Link>
            ))}
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {editorialCafes.length
              ? editorialCafes.map((cafe, i) => (
                  <Reveal key={cafe.id} delay={i * 60}>
                    <CafeCard cafe={cafe} />
                  </Reveal>
                ))
              : Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex min-h-[380px] flex-col justify-between rounded-[1.6rem] border border-dashed border-bark/20 bg-paper/60 p-6">
                    <span className="tag w-fit bg-cream">Café profile</span>
                    <div>
                      <p className="font-display text-2xl">Live café list is loading.</p>
                      <p className="mt-2 text-sm text-bark/55">
                        The marketing site reads live data from the SipCircle API. Start the API to preview seeded Jaipur cafés.
                      </p>
                    </div>
                  </div>
                ))}
          </div>

          <p className="mt-6 text-center text-[0.72rem] text-bark/45">
            Preview profiles use fictional café names and seed reviews. Founding partnerships will be announced only
            after verification.{' '}
            <Link href="/partner" className="link-underline">Your café could be one of 15 →</Link>
          </p>
        </div>
      </section>

      <section id="plans" className="scroll-mt-24 bg-espresso py-20 text-paper sm:py-24">
        <div className="wrap">
          <Reveal>
            <SectionHeading
              invert
              eyebrow="Memberships"
              title={
                <>
                  Choose your <span className="italic text-[#E9B68C]">coffee cadence.</span>
                </>
              }
              copy="Simple monthly plans. No unlimited-coffee fiction. Credits are for eligible coffees; food and premium upgrades are paid at the café."
              action={
                <Link href="/memberships" className="btn btn-cream">
                  Compare plans <ArrowUpRight />
                </Link>
              }
            />
          </Reveal>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {heroPlans.map((plan, i) => (
              <Reveal key={plan.id} delay={i * 70}>
                <PlanCard plan={plan} featured={plan.slug === 'explorer' || (heroPlans.length === 3 && i === 1)} />
              </Reveal>
            ))}
            {!heroPlans.length ? (
              <div className="col-span-full rounded-2xl border border-paper/20 p-8 text-center text-paper/60">
                Membership plans load from the API. Add plans in admin to see them here.
              </div>
            ) : null}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 text-[0.72rem] text-paper/45 sm:flex-row sm:items-center">
            <p>Prices shown are illustrative preview pricing, inclusive of applicable taxes. Auto-renew is opt-in only.</p>
            <Link href="/legal/refunds" className="link-underline text-paper/60 hover:text-paper">
              Cancellation & refund policy
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="wrap">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <div>
                <span className="eyebrow text-bark/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                  Why SipCircle
                </span>
                <h2 className="mt-3 text-[2.4rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.2rem]">
                  A membership built around <span className="italic text-clay">Jaipur</span>, not a delivery app.
                </h2>
                <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-bark/65">
                  We are not another restaurant marketplace with coffee bolted on. SipCircle is a small, opinionated
                  club for the way this city actually drinks coffee — slow, social and spread across neighbourhoods.
                </p>

                <div className="mt-8 rounded-2xl border border-bark/12 bg-paper/60 p-5">
                  <div className="flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-bark/45">
                    <Star className="h-3 w-3 text-caramel" /> Member promise
                  </div>
                  <p className="mt-2 font-display text-xl leading-snug">
                    Your credits are always shown before you redeem. No surprise deductions. Ever.
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  k: '01',
                  t: 'One membership, many doors',
                  c: 'Your loyalty belongs to your own taste, not one café’s loyalty card. Try a new room every week.',
                },
                {
                  k: '02',
                  t: 'Credits, not coupons',
                  c: 'A real balance in your wallet, with a full transaction history. Redeem in seconds, not in “offers”.',
                },
                {
                  k: '03',
                  t: 'Fair to cafés',
                  c: 'Cafés earn an agreed payout per redeemed coffee. When members add a croissant, the café keeps that too.',
                },
                {
                  k: '04',
                  t: 'Built mobile-first',
                  c: 'Discovery, QR redemption and wallet live in one app. The website tells the story; the app does the work.',
                },
              ].map((item, i) => (
                <Reveal key={item.k} delay={i * 70}>
                  <div className={`flex h-full flex-col rounded-[1.5rem] border border-bark/12 p-6 ${i === 0 ? 'bg-[#EADCC7]' : 'bg-paper/60'}`}>
                    <span className="font-display text-sm text-ember">{item.k}</span>
                    <h3 className="mt-8 font-display text-xl leading-tight">{item.t}</h3>
                    <p className="mt-2 text-[0.83rem] leading-relaxed text-bark/60">{item.c}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-bark/10 bg-sand/40 py-20 sm:py-24">
        <div className="wrap">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_0.85fr]">
            <Reveal>
              <div>
                <span className="eyebrow text-bark/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                  The Jaipur map
                </span>
                <h2 className="mt-3 max-w-xl text-[2.4rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.2rem]">
                  Twelve neighbourhoods. One <span className="italic text-clay">very</span> good excuse to cross town.
                </h2>
                <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-bark/65">
                  We are starting where Jaipur already drinks coffee. One membership follows you from a C-Scheme
                  work morning to a Raja Park evening, no new loyalty card required.
                </p>
                <div className="mt-8 flex items-center gap-4 text-[0.7rem] text-bark/50">
                  <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-ember" /> Launch neighbourhood</span>
                  <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full border border-bark/30" /> Future city</span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-bark/10 bg-paper px-5 py-4">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-bark/45">Jaipur · neighbourhood index</p>
                  <span className="tag bg-cream">Preview</span>
                </div>
                <ul className="divide-y divide-bark/10">
                  {JAIPUR_LOCALITIES.slice(0, 9).map((locality, i) => {
                    const count = localities.find((l) => l.locality === locality)?.cafeCount ?? 0;
                    return (
                      <li key={locality}>
                        <Link
                          href={`/cafes?locality=${encodeURIComponent(locality)}`}
                          className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-cream/60"
                        >
                          <span className="flex items-center gap-4">
                            <span className="font-mono text-[0.6rem] text-bark/35">{String(i + 1).padStart(2, '0')}</span>
                            <span className="text-[0.9rem] font-medium">{locality}</span>
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="text-[0.7rem] text-bark/45">{count ? `${count} preview` : 'coming soon'}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-bark/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-espresso" />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-espresso py-20 text-paper sm:py-24">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <div>
              <span className="eyebrow text-paper/45">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                The honest bit
              </span>
              <h2 className="mt-4 max-w-xl text-[2.5rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.4rem]">
                No fake five-star quotes. <span className="italic text-[#E9B68C]">We haven’t launched yet.</span>
              </h2>
              <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-paper/60">
                This is a preview build. The cafés and reviews on this site are seed data, not signed partners.
                Instead of inventing testimonials, here is exactly what we are building for you:
              </p>
              <ul className="mt-7 space-y-4">
                {[
                  'A clear credit balance, visible before and after every redemption.',
                  'A QR that expires in minutes and can only be used once — no screenshot games.',
                  'No auto-renew unless you personally switch it on.',
                  'Real café partners announced only after documents and menus are verified.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[0.88rem] leading-relaxed text-paper/75">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div id="join">
              <div className="mb-5">
                <p className="font-display text-2xl">Be a founding member.</p>
                <p className="mt-1 text-[0.85rem] text-paper/55">Jaipur only. First access, founding pricing, zero spam.</p>
              </div>
              <WaitlistForm />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="wrap">
          <div className="grid gap-10 rounded-[2rem] border border-bark/12 bg-[#EADCC7] p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-14">
            <Reveal>
              <div>
                <span className="eyebrow text-bark/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                  For café owners
                </span>
                <h2 className="mt-3 max-w-md text-[2.3rem] leading-[1.03] tracking-[-0.045em] sm:text-[2.9rem]">
                  New faces. New regulars. <span className="italic text-clay">No fixed fee.</span>
                </h2>
                <p className="mt-4 max-w-md text-[0.92rem] leading-relaxed text-bark/65">
                  We are onboarding 10–15 independent Jaipur cafés for launch. You earn an agreed payout for every
                  successful redemption — and keep every rupee members spend on food and extras.
                </p>
                <div className="mt-6 grid gap-2.5 text-[0.82rem] text-bark/70">
                  {['Discovery in front of Jaipur’s coffee crowd', 'A simple scanner for staff, with duplicate protection', 'Transparent settlements, itemised per redemption'].map((b) => (
                    <div key={b} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-espresso" />
                      {b}
                    </div>
                  ))}
                </div>
                <Link href="/partner" className="btn btn-dark mt-7">
                  Join as a café partner <ArrowUpRight />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="rounded-[1.5rem] bg-paper p-6">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-bark/45">Payout maths, plainly</p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-baseline justify-between border-b border-bark/10 pb-3">
                    <span className="text-sm text-bark/60">Agreed payout / redemption</span>
                    <span className="font-display text-xl">{inr(7000)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-bark/10 pb-3">
                    <span className="text-sm text-bark/60">200 redemptions / month</span>
                    <span className="font-display text-xl">{inr(1400000)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-bark/10 pb-3">
                    <span className="text-sm text-bark/60">Fixed platform fee</span>
                    <span className="font-display text-xl">₹0</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium">Plus add-on sales</span>
                    <span className="text-right text-[0.7rem] text-bark/50">Croissants, sandwiches,<br />extra drinks — yours</span>
                  </div>
                </div>
                <p className="mt-5 rounded-xl bg-cream p-3 text-[0.66rem] leading-relaxed text-bark/55">
                  Illustrative rates for preview. Final payout is agreed per café and per eligible drink, and is never
                  changed by café staff or customers.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 border-t border-bark/10 bg-paper py-20 sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_0.7fr]">
          <Reveal>
            <div>
              <span className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" />
                Questions, answered
              </span>
              <h2 className="mt-3 text-[2.4rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.2rem]">
                The important <span className="italic text-clay">small print.</span>
              </h2>
              <Faq
                className="mt-8"
                items={FAQS.map((f) => ({ question: f.q, answer: f.a }))}
              />
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="card sticky top-28 p-7">
              <CoffeeCup className="h-20 w-20 text-espresso/70" />
              <p className="mt-4 font-display text-[1.9rem] leading-tight">Still deciding?</p>
              <p className="mt-2 text-[0.86rem] leading-relaxed text-bark/60">
                Join the founding circle and we’ll send one honest email when memberships open in your
                neighbourhood. No countdown timers, no daily nudges.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link href="/memberships" className="btn btn-dark">See membership plans <ArrowUpRight /></Link>
                <Link href="/contact" className="btn btn-outline">Ask us something</Link>
              </div>
              <div className="mt-6 flex items-center gap-2 border-t border-bark/10 pt-4 text-[0.65rem] text-bark/45">
                <Star className="h-3 w-3 text-caramel" />
                Brewed in {SITE.city}. Built for the city’s café regulars.
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': `${SITE.url}/#organization`,
                name: 'SipCircle',
                url: SITE.url,
                areaServed: { '@type': 'City', name: 'Jaipur' },
                description:
                  'A multi-café coffee membership for Jaipur, Rajasthan. One monthly membership, redeemable at independent cafés.',
              },
              {
                '@type': 'WebSite',
                '@id': `${SITE.url}/#website`,
                url: SITE.url,
                name: 'SipCircle',
                inLanguage: 'en-IN',
                publisher: { '@id': `${SITE.url}/#organization` },
              },
              {
                '@type': 'FAQPage',
                mainEntity: FAQS.map((f) => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: f.a },
                })),
              },
            ],
          }),
        }}
      />
    </>
  );
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl leading-none tracking-tight">{value}</p>
      <p className="mt-1 text-[0.62rem] uppercase tracking-[0.1em] text-bark/45">{label}</p>
    </div>
  );
}

