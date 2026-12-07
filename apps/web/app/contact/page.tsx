import Link from 'next/link';
import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact-form';
import { Faq } from '@/components/faq';
import { ArrowUpRight, Bean } from '@/components/coffee-art';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact SipCircle',
  description:
    'Questions about SipCircle memberships, café partnerships or the Jaipur launch? Talk to the founding team. We reply within one working day.',
  alternates: { canonical: '/contact' },
};

const FAQS = [
  {
    q: 'I want to join as a member. Is the app live?',
    a: 'Not yet. Memberships are opening in phases as cafés are verified. Join the founding waitlist from the memberships page and we’ll message you when your neighbourhood is ready.',
  },
  {
    q: 'I own a café. How do I apply?',
    a: 'Use the partner application form. It creates your partner account and sends your café for verification. We review FSSAI, address and menu before onboarding.',
  },
  {
    q: 'I have a payment or refund issue.',
    a: 'Include the phone number and approximate date in your message. If you have a payment reference, add it too. Refund policy details are on the refunds page.',
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="pb-12 pt-12 sm:pt-16">
        <div className="wrap max-w-3xl">
          <span className="eyebrow rounded-full border border-bark/15 bg-paper/70 px-3 py-1.5 text-bark/60">
            <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Talk to a human
          </span>
          <h1 className="mt-6 text-[3.1rem] leading-[0.95] tracking-[-0.055em] sm:text-[4.2rem]">
            Questions with your <span className="italic text-clay">coffee?</span>
          </h1>
          <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-bark/65">
            Membership, cafés, press or a stubborn payment issue — write to us. A small team in Jaipur reads every
            message.
          </p>
        </div>
      </section>

      <section className="pb-20">
        <div className="wrap grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <ContactForm />

          <div className="space-y-4">
            <div className="rounded-[1.5rem] bg-espresso p-6 text-paper">
              <Bean className="h-7 w-5 text-caramel" />
              <p className="mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-paper/45">Email</p>
              <a href={`mailto:${SITE.email}`} className="link-underline mt-1 block text-lg font-medium">
                {SITE.email}
              </a>
              <p className="mt-3 text-[0.78rem] leading-relaxed text-paper/50">
                We reply within one working day, Monday–Saturday, 10am–6pm IST.
              </p>
            </div>

            <div className="card p-5">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bark/45">Quick routes</p>
              <div className="mt-3 divide-y divide-bark/10">
                {[
                  ['/memberships', 'Membership plans & waitlist'],
                  ['/partner', 'Apply as a café partner'],
                  ['/legal/refunds', 'Cancellation & refunds'],
                  ['/cafes', 'Explore Jaipur cafés'],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="group flex items-center justify-between py-3 text-[0.85rem]">
                    <span>{label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-bark/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-bark/12 bg-paper/50 p-5">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-bark/45">Data & privacy</p>
              <p className="mt-2 text-[0.78rem] leading-relaxed text-bark/60">
                We only use your message to answer you. See the{' '}
                <Link href="/legal/privacy" className="link-underline">privacy policy</Link> for how data is handled.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-bark/10 bg-paper py-16">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="eyebrow text-bark/50">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Before you write
            </span>
            <h2 className="mt-3 text-[2rem] leading-tight tracking-[-0.04em]">Quick answers.</h2>
          </div>
          <Faq items={FAQS.map((f) => ({ question: f.q, answer: f.a }))} />
        </div>
      </section>
    </>
  );
}
