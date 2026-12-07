import Link from 'next/link';
import type { Metadata } from 'next';
import { apiGet } from '@/lib/api';
import type { CafeListPayload, Locality } from '@/lib/types';
import { CafeCard } from '@/components/cafe-card';
import { ArrowUpRight, Bean, Star } from '@/components/coffee-art';
import { JAIPUR_LOCALITIES, SITE } from '@/lib/site';
import { NearMeButton } from '@/components/near-me';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Coffee shops in Jaipur',
  description:
    'Explore Jaipur cafés in the SipCircle coffee club. Search by neighbourhood — C-Scheme, Malviya Nagar, Raja Park, Civil Lines and more — and see exactly which coffees are included in your membership.',
  alternates: { canonical: '/cafes' },
};

const CATEGORIES = [
  { value: '', label: 'Any coffee' },
  { value: 'ESPRESSO', label: 'Espresso' },
  { value: 'COLD_COFFEE', label: 'Cold coffee' },
  { value: 'BREW', label: 'Brew bar' },
  { value: 'SIGNATURE', label: 'Signatures' },
];

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'nearest', label: 'Nearest' },
];

type SearchParams = Promise<{
  q?: string;
  locality?: string;
  sort?: string;
  category?: string;
  page?: string;
  lat?: string;
  lng?: string;
}>;

export default async function CafesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const params = new URLSearchParams({ page: String(page), limit: '12', sort: sp.sort || 'popular' });
  if (sp.q) params.set('q', sp.q);
  if (sp.locality) params.set('locality', sp.locality);
  if (sp.category) params.set('category', sp.category);
  if (sp.lat) params.set('lat', sp.lat);
  if (sp.lng) params.set('lng', sp.lng);

  const [data, localities] = await Promise.all([
    apiGet<CafeListPayload>(`/cafes?${params.toString()}`),
    apiGet<Locality[]>('/cafes/meta/localities'),
  ]);

  const cafes = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <>
      <section className="relative overflow-hidden pb-10 pt-12 sm:pt-16">
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-ember/5 blur-3xl" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="text-[0.7rem] text-bark/45">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-bark/70">Cafés</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <span className="eyebrow text-bark/50">
                <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Jaipur · coffee map
              </span>
              <h1 className="mt-4 max-w-3xl text-[3rem] leading-[0.95] tracking-[-0.055em] sm:text-[4.1rem]">
                Find your next <span className="italic text-clay">regular.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-bark/65">
                Search Jaipur’s independent coffee rooms by neighbourhood or the drink you feel like. Every card
                shows how many eligible drinks are included with your membership.
              </p>
            </div>
            <div className="rounded-2xl border border-bark/12 bg-paper/60 p-5 text-[0.78rem] leading-relaxed text-bark/60">
              <div className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bark/45">
                <Bean className="h-4 w-3 text-caramel" /> Preview environment
              </div>
              <p className="mt-2">
                These café profiles are illustrative demo data while we verify founding Jaipur partners. We will
                only label a café “partner” once its documents and menu are approved.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sticky top-[102px] z-30 border-y border-bark/10 bg-cream/90 py-3 backdrop-blur-xl">
        <div className="wrap flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form action="/cafes" method="get" className="flex flex-1 flex-col gap-2 sm:flex-row">
            <label htmlFor="cafe-search" className="sr-only">Search cafés</label>
            <input
              id="cafe-search"
              name="q"
              defaultValue={sp.q}
              placeholder="Search café, neighbourhood, coffee…"
              className="input !py-2.5 flex-1 sm:max-w-xs"
            />
            <select name="locality" defaultValue={sp.locality ?? ''} aria-label="Filter by locality" className="input !w-auto !py-2.5">
              <option value="">All localities</option>
              {JAIPUR_LOCALITIES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <select name="sort" defaultValue={sp.sort ?? 'popular'} aria-label="Sort cafés" className="input !w-auto !py-2.5">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            {sp.category ? <input type="hidden" name="category" value={sp.category} /> : null}
            <button type="submit" className="btn btn-dark !py-2.5">Filter</button>
          </form>
          <NearMeButton />
        </div>
      </section>

      <section className="pb-20 pt-8">
        <div className="wrap">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = (sp.category ?? '') === cat.value;
                const q = new URLSearchParams();
                if (sp.q) q.set('q', sp.q);
                if (sp.locality) q.set('locality', sp.locality);
                if (cat.value) q.set('category', cat.value);
                return (
                  <Link
                    key={cat.value || 'all'}
                    href={`/cafes${q.toString() ? `?${q.toString()}` : ''}`}
                    className={`tag transition-colors ${active ? 'border-espresso bg-espresso text-paper' : 'bg-paper hover:border-espresso'}`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </div>
            <p className="text-[0.75rem] text-bark/50">
              {data ? <><strong className="text-ink">{total}</strong> {total === 1 ? 'café' : 'cafés'} in this view</> : 'Live café list unavailable'}
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cafes.map((cafe) => (
              <CafeCard key={cafe.id} cafe={cafe} />
            ))}
          </div>

          {!cafes.length ? (
            <div className="rounded-[1.75rem] border border-dashed border-bark/20 bg-paper/50 px-6 py-16 text-center">
              <Star className="mx-auto h-6 w-6 text-caramel" />
              <h2 className="mt-4 font-display text-2xl">No cafés match this search.</h2>
              <p className="mx-auto mt-2 max-w-md text-[0.85rem] leading-relaxed text-bark/55">
                {data
                  ? 'Try a wider locality or a different coffee type. Our founding café list grows as Jaipur partners are verified.'
                  : 'The café API is not responding. Start the SipCircle API to explore seeded Jaipur profiles.'}
              </p>
              <Link href="/cafes" className="btn btn-outline mt-5">Clear filters</Link>
            </div>
          ) : null}

          {data?.hasMore || page > 1 ? (
            <div className="mt-10 flex items-center justify-center gap-3">
              {page > 1 ? (
                <Link href={`/cafes?${pageHref(sp, page - 1)}`} className="btn btn-outline">Previous</Link>
              ) : null}
              <span className="text-[0.75rem] text-bark/45">Page {page}</span>
              {data?.hasMore ? (
                <Link href={`/cafes?${pageHref(sp, page + 1)}`} className="btn btn-dark">Next <ArrowUpRight /></Link>
              ) : null}
            </div>
          ) : null}

          <div className="mt-16 rounded-[1.75rem] bg-espresso p-6 text-paper sm:p-9">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="eyebrow text-paper/45">Mapping Jaipur, honestly</p>
                <h2 className="mt-2 font-display text-2xl leading-snug sm:text-3xl">
                  We’re starting with 10–15 founding cafés, not a fake 100.
                </h2>
                <p className="mt-2 max-w-xl text-[0.82rem] leading-relaxed text-paper/55">
                  {localities?.length
                    ? `${localities.length} neighbourhoods already have preview profiles. Real partnerships will appear here only after verification.`
                    : 'Explore the neighbourhoods we are building in, then apply to join as a founding café.'}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link href="/partner" className="btn btn-cream">Partner with us <ArrowUpRight /></Link>
                <Link href="/memberships" className="btn border border-paper/25 text-paper hover:bg-paper/10">Join the club</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Coffee shops in Jaipur on SipCircle',
            numberOfItems: cafes.length,
            itemListElement: cafes.map((cafe, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: cafe.name,
              url: `${SITE.url}/cafes/${cafe.slug}`,
            })),
          }),
        }}
      />
    </>
  );
}

function pageHref(
  sp: { q?: string; locality?: string; sort?: string; category?: string; lat?: string; lng?: string },
  page: number,
) {
  const params = new URLSearchParams({ page: String(page) });
  if (sp.q) params.set('q', sp.q);
  if (sp.locality) params.set('locality', sp.locality);
  if (sp.sort) params.set('sort', sp.sort);
  if (sp.category) params.set('category', sp.category);
  if (sp.lat) params.set('lat', sp.lat);
  if (sp.lng) params.set('lng', sp.lng);
  return params.toString();
}
