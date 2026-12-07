import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { apiGet } from '@/lib/api';
import type { CafeDetail, CafeListPayload, Plan } from '@/lib/types';
import { inr, todayHours } from '@/lib/format';
import { CafeTile } from '@/components/cafe-tile';
import { ArrowUpRight, Bean, CoffeeCup, Star } from '@/components/coffee-art';
import { CafeCard } from '@/components/cafe-card';
import { SITE } from '@/lib/site';

export const dynamic = 'force-dynamic';

const CATEGORY_LABELS: Record<string, string> = {
  ESPRESSO: 'Espresso bar',
  BREW: 'Brew bar',
  COLD_COFFEE: 'Cold coffee',
  SIGNATURE: 'House signatures',
  TEA: 'Tea & chai',
  FOOD: 'Kitchen',
  DESSERT: 'Bakery & desserts',
};

const DAYS = [
  ['mon', 'Monday'],
  ['tue', 'Tuesday'],
  ['wed', 'Wednesday'],
  ['thu', 'Thursday'],
  ['fri', 'Friday'],
  ['sat', 'Saturday'],
  ['sun', 'Sunday'],
] as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cafe = await apiGet<CafeDetail>(`/cafes/${slug}`, 120);
  if (!cafe) return { title: 'Café not found' };
  return {
    title: `${cafe.name}, ${cafe.locality} — coffee membership café`,
    description: `${cafe.name} in ${cafe.locality}, Jaipur. See which coffees are included with a SipCircle membership, the full menu, opening hours and directions.`,
    alternates: { canonical: `/cafes/${cafe.slug}` },
    openGraph: {
      title: `${cafe.name} · SipCircle Jaipur`,
      description: cafe.tagline ?? `${cafe.locality}, Jaipur`,
    },
  };
}

export default async function CafePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cafe = await apiGet<CafeDetail>(`/cafes/${slug}`, 60);
  if (!cafe) notFound();

  const [plans, nearby] = await Promise.all([
    apiGet<Plan[]>('/plans'),
    apiGet<CafeListPayload>(`/cafes?locality=${encodeURIComponent(cafe.locality)}&limit=4`),
  ]);

  const eligible = cafe.menu.flatMap((group) => group.items).filter((item) => item.isMembershipEligible && item.isAvailable);
  const cheapestPlan = plans?.length ? [...plans].sort((a, b) => a.pricePaise - b.pricePaise)[0] : null;
  const cheapestEligible = eligible.length ? Math.min(...eligible.map((i) => i.pricePaise)) : null;
  const today = todayHours(cafe.openingHours);
  const mapsUrl =
    cafe.latitude != null && cafe.longitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${cafe.latitude},${cafe.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cafe.name}, ${cafe.address}`)}`;

  const others = (nearby?.items ?? []).filter((c) => c.slug !== cafe.slug).slice(0, 3);

  return (
    <>
      <section className="pb-10 pt-6">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="text-[0.7rem] text-bark/45">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/cafes" className="hover:text-ink">Cafés</Link>
            <span className="mx-2">/</span>
            <span className="text-bark/70">{cafe.name}</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <CafeTile
                name={cafe.name}
                locality={cafe.locality}
                tone={cafe.coverUrl}
                className="aspect-[16/10] rounded-[1.75rem]"
                stamp="preview profile"
              />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="tag bg-paper"><Star className="h-3 w-3 text-caramel" /> {cafe.ratingCount ? `${cafe.ratingAvg.toFixed(1)} (${cafe.ratingCount})` : 'New'}</span>
                <span className="tag bg-paper">{cafe.locality}</span>
                {today ? <span className="tag bg-paper">Today: {today}</span> : null}
                <span className="tag border-ember/20 bg-ember/10 text-[#9E2F0D]">Preview café profile</span>
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <p className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> {cafe.locality} · Jaipur
              </p>
              <h1 className="mt-3 text-[2.7rem] leading-[0.98] tracking-[-0.05em] sm:text-[3.6rem]">{cafe.name}</h1>
              {cafe.tagline ? <p className="mt-2 font-display text-xl italic text-bark/60">{cafe.tagline}</p> : null}
              <p className="mt-4 max-w-xl text-[0.92rem] leading-relaxed text-bark/65">{cafe.description}</p>

              <div className="mt-5 space-y-2 text-[0.85rem] text-bark/65">
                <p>{cafe.address}</p>
                {cafe.landmark ? <p className="text-bark/45">{cafe.landmark}</p> : null}
                {cafe.phone ? <p className="text-bark/45">{cafe.phone}</p> : null}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link href={`/account?cafe=${encodeURIComponent(cafe.slug)}`} className="btn btn-dark">
                  Use a credit here <ArrowUpRight />
                </Link>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  Get directions
                </a>
              </div>

              {cafe.amenities.length ? (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {cafe.amenities.map((a) => (
                    <span key={a} className="tag border-bark/10 bg-paper/60 text-bark/60">{a}</span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {cafe.offers.length ? (
            <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-ember/20 bg-[#EFD8C1] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Bean className="mt-0.5 h-5 w-4 shrink-0 text-clay" />
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-bark/45">Preview offer</p>
                  <p className="mt-0.5 font-display text-lg leading-tight">{cafe.offers[0].title}</p>
                  {cafe.offers[0].description ? (
                    <p className="mt-1 text-[0.78rem] text-bark/60">{cafe.offers[0].description}</p>
                  ) : null}
                </div>
              </div>
              <Link href="/memberships" className="btn btn-dark shrink-0 !py-2.5 text-xs">See memberships</Link>
            </div>
          ) : null}
        </div>
      </section>

      <section className="border-t border-bark/10 bg-paper py-14">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_340px]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="eyebrow text-bark/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" /> The menu
                </span>
                <h2 className="mt-2 text-[2rem] leading-tight tracking-[-0.04em] sm:text-[2.6rem]">What to order.</h2>
              </div>
              <p className="text-[0.75rem] text-bark/45">
                <strong className="text-ink">{eligible.length}</strong> membership {eligible.length === 1 ? 'drink' : 'drinks'} here
              </p>
            </div>

            <div className="mt-8 space-y-10">
              {cafe.menu.map((group) => {
                const items = group.items.filter((item) => item.isAvailable);
                if (!items.length) return null;
                return (
                  <div key={group.category}>
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-[1.35rem] tracking-tight">{CATEGORY_LABELS[group.category] ?? group.category}</h3>
                      <span className="h-px flex-1 bg-bark/12" />
                      <span className="text-[0.65rem] uppercase tracking-[0.14em] text-bark/35">{items.length} items</span>
                    </div>
                    <ul className="mt-3 divide-y divide-bark/10">
                      {items.map((item) => (
                        <li key={item.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium">{item.name}</p>
                              {item.isMembershipEligible ? (
                                <span className="tag border-olive/25 bg-olive/10 text-[0.58rem] text-olive">Included with membership</span>
                              ) : null}
                              {item.isMembershipEligible && item.upgradePaise > 0 ? (
                                <span className="tag border-caramel/25 bg-caramel/10 text-[0.58rem] text-[#7A4A1F]">
                                  +{inr(item.upgradePaise)} upgrade at café
                                </span>
                              ) : null}
                            </div>
                            {item.description ? <p className="mt-0.5 max-w-md text-[0.78rem] leading-relaxed text-bark/50">{item.description}</p> : null}
                          </div>
                          <div className="shrink-0 text-left sm:text-right">
                            {item.isMembershipEligible ? (
                              <>
                                <p className="text-[0.8rem] font-semibold">₹0 with membership</p>
                                <p className="text-[0.68rem] text-bark/40">retail {inr(item.pricePaise)}</p>
                              </>
                            ) : (
                              <>
                                <p className="text-[0.85rem] font-semibold">{inr(item.pricePaise)}</p>
                                <p className="text-[0.68rem] text-bark/40">pay at café</p>
                              </>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <p className="mt-8 rounded-xl border border-bark/10 bg-cream/60 p-4 text-[0.72rem] leading-relaxed text-bark/55">
              Membership covers eligible coffees only. Food, desserts, extra drinks and premium upgrades are paid
              directly to the café. Menu and pricing are illustrative preview data.
            </p>
          </div>

          <aside className="space-y-4">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-[1.5rem] bg-espresso p-6 text-paper">
                <CoffeeCup className="h-14 w-14 text-paper/80" />
                <p className="mt-3 font-display text-2xl leading-tight">Coffee here, on us.</p>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-paper/55">
                  {cheapestPlan
                    ? `${cheapestPlan.credits} coffees a month from ${inr(cheapestPlan.pricePaise)}. Use one credit for any eligible drink.`
                    : 'One monthly membership, redeemable across all participating Jaipur cafés.'}
                </p>
                {cheapestEligible ? (
                  <div className="mt-4 flex items-baseline justify-between border-t border-paper/15 pt-3 text-[0.75rem]">
                    <span className="text-paper/50">Cheapest included drink</span>
                    <span className="font-semibold">{inr(cheapestEligible)}</span>
                  </div>
                ) : null}
                <Link href="/memberships" className="btn btn-cream mt-4 w-full">
                  Get a membership <ArrowUpRight />
                </Link>
              </div>

              <div className="card p-5">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bark/45">Opening hours</p>
                <ul className="mt-3 space-y-1.5 text-[0.78rem]">
                  {DAYS.map(([key, label]) => {
                    const slot = cafe.openingHours?.[key];
                    return (
                      <li key={key} className="flex items-center justify-between gap-4">
                        <span className="text-bark/55">{label}</span>
                        <span className={slot?.closed || !slot ? 'text-bark/35' : 'font-medium'}>
                          {slot?.closed ? 'Closed' : slot ? `${slot.open} – ${slot.close}` : '—'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="card p-5">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bark/45">Find it</p>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-bark/60">{cafe.address}</p>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="link-underline mt-3 inline-block text-[0.75rem] text-bark/70">
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-bark/10 py-14">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Member notes
              </span>
              <h2 className="mt-2 text-[2rem] leading-tight tracking-[-0.04em]">What people are saying.</h2>
            </div>
            <span className="tag border-ember/20 bg-ember/10 text-[#9E2F0D]">Preview: fictional demo reviews</span>
          </div>

          {cafe.reviews.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cafe.reviews.slice(0, 3).map((review) => (
                <div key={review.id} className="rounded-2xl border border-bark/12 bg-paper p-5">
                  <div className="flex items-center gap-1 text-caramel">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'opacity-100' : 'opacity-20'}`} />
                    ))}
                  </div>
                  <p className="mt-3 text-[0.85rem] leading-relaxed text-bark/70">“{review.comment}”</p>
                  <p className="mt-3 text-[0.7rem] font-medium text-bark/45">— {review.user.name} · demo review</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-bark/50">No reviews yet.</p>
          )}

          <p className="mt-4 text-[0.68rem] text-bark/40">
            Reviews shown are seed data for product preview, not real customer testimonials.
          </p>
        </div>
      </section>

      {others.length ? (
        <section className="border-t border-bark/10 bg-paper py-14">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="eyebrow text-bark/50">
                  <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Keep exploring
                </span>
                <h2 className="mt-2 text-[1.8rem] leading-tight tracking-[-0.04em]">More in {cafe.locality}.</h2>
              </div>
              <Link href={`/cafes?locality=${encodeURIComponent(cafe.locality)}`} className="btn btn-outline !py-2.5 text-xs">
                See all <ArrowUpRight />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((c) => <CafeCard key={c.id} cafe={c} />)}
            </div>
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CafeOrCoffeeShop',
            name: cafe.name,
            description: cafe.tagline ?? cafe.description,
            url: `${SITE.url}/cafes/${cafe.slug}`,
            address: {
              '@type': 'PostalAddress',
              streetAddress: cafe.address,
              addressLocality: 'Jaipur',
              addressRegion: 'Rajasthan',
              addressCountry: 'IN',
            },
            ...(cafe.latitude != null && cafe.longitude != null
              ? { geo: { '@type': 'GeoCoordinates', latitude: cafe.latitude, longitude: cafe.longitude } }
              : {}),
            servesCuisine: 'Coffee',
            priceRange: '₹₹',
          }),
        }}
      />
    </>
  );
}
