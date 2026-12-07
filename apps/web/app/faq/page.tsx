import Link from 'next/link';
import type { Metadata } from 'next';
import { Faq } from '@/components/faq';
import { ArrowUpRight, Bean } from '@/components/coffee-art';

export const metadata: Metadata = {
  title: 'FAQ — coffee memberships in Jaipur',
  description:
    'Answers about SipCircle memberships: credits, eligible coffees, redemption QR codes, café availability, auto-renewal, cancellations and refunds in Jaipur.',
  alternates: { canonical: '/faq' },
};

const MEMBER_FAQS = [
  {
    q: 'What is SipCircle?',
    a: 'SipCircle is a Jaipur-first, multi-café coffee membership. You pay once a month for a fixed number of coffee credits, then redeem them for eligible speciality coffees at participating independent cafés across the city.',
  },
  {
    q: 'How many coffees do I get?',
    a: 'Plans currently range from 5 to 16 coffees a month. Exact prices, credit counts and validity are always shown on the membership page and in the app before you pay — we do not hide the maths.',
  },
  {
    q: 'Is it unlimited coffee?',
    a: 'No. Each plan has a clear credit balance and a validity period, usually 30 days. We would rather be honest than sell “unlimited” coffee that cafés cannot afford to serve.',
  },
  {
    q: 'Which drinks are included?',
    a: 'Each café lists its membership-eligible drinks: typically espresso, flat white, cappuccino, filter, pour-over, cold brew and iced coffee. Premium drinks may carry a small upgrade payable at the café. Every café profile shows the exact list.',
  },
  {
    q: 'How does redemption work?',
    a: 'Choose an eligible drink at the café, open your membership and tap redeem. The app generates a secure, single-use QR that expires in roughly two minutes. Staff scan it, our server validates the membership and café and deducts one credit atomically. Screenshots and repeat scans are rejected.',
  },
  {
    q: 'Do credits roll over?',
    a: 'No. Credits are valid for the plan period shown in your app. We display the expiry date prominently so nothing disappears by surprise.',
  },
  {
    q: 'Can I use my credits for a friend?',
    a: 'Yes. Credits belong to your membership, not to a specific drink. If the café allows it, you can redeem two eligible drinks in one visit using two credits.',
  },
  {
    q: 'Do I have to auto-renew?',
    a: 'No. Auto-renew is off by default and only switches on if you explicitly enable it. You can turn it off any time before the renewal date. We never take a renewal payment silently.',
  },
  {
    q: 'What happens if I cancel?',
    a: 'Your membership stays active until the end of the cycle you already paid for, including remaining credits. It simply will not renew. Unused credits expire at the end of that cycle.',
  },
  {
    q: 'What is not included?',
    a: 'Food, desserts, extra drinks and premium upgrades are paid directly to the café. Café partners keep that revenue, which is part of why the model works for them.',
  },
  {
    q: 'When does SipCircle launch?',
    a: 'We are pre-launch, verifying a founding cohort of 10–15 independent Jaipur cafés. The café profiles on this website are clearly labelled preview data, not signed partnerships. Join the founding waitlist to hear when your neighbourhood opens.',
  },
  {
    q: 'I own a café. How do I join?',
    a: 'Use the partner application form. It creates your partner account and sends your café for verification. There is no fixed monthly platform fee; you earn an agreed payout for every confirmed redemption.',
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="wrap max-w-4xl">
          <span className="eyebrow rounded-full border border-bark/15 bg-paper/70 px-3 py-1.5 text-bark/60">
            <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Questions, answered
          </span>
          <h1 className="mt-6 max-w-3xl text-[3.2rem] leading-[0.94] tracking-[-0.055em] sm:text-[4.4rem]">
            The important <span className="italic text-clay">small print.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-bark/65">
            Credits, cafés, QR codes, refunds and the honest limits of the membership. If something is still unclear,
            write to us — a human replies.
          </p>
        </div>
      </section>

      <section className="pb-20">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_320px]">
          <Faq items={MEMBER_FAQS.map((f) => ({ question: f.q, answer: f.a }))} />

          <aside className="space-y-4">
            <div className="rounded-[1.5rem] bg-espresso p-6 text-paper lg:sticky lg:top-28">
              <Bean className="h-7 w-5 text-caramel" />
              <p className="mt-4 font-display text-2xl leading-tight">Still deciding?</p>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-paper/55">
                Compare plans side by side, or ask us anything before you commit. No countdown timers, no daily
                nudges.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link href="/memberships" className="btn btn-cream">
                  See memberships <ArrowUpRight />
                </Link>
                <Link href="/contact" className="btn border border-paper/25 text-paper hover:bg-paper/10">
                  Contact us
                </Link>
              </div>
            </div>
            <div className="card p-5 text-[0.78rem] leading-relaxed text-bark/60">
              Own a café?{' '}
              <Link href="/partner" className="link-underline">
                Read the partner FAQ
              </Link>{' '}
              for payout, scanner and settlement answers.
            </div>
          </aside>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: MEMBER_FAQS.map((f) => ({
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
