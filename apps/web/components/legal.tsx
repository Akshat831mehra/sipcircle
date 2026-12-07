import Link from 'next/link';
import type { ReactNode } from 'react';

export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <section className="border-b border-bark/10 pb-10 pt-12">
        <div className="wrap max-w-4xl">
          <nav aria-label="Breadcrumb" className="text-[0.7rem] text-bark/45">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-bark/70">Legal</span>
          </nav>
          <p className="eyebrow mt-6 text-bark/45">Legal · pre-launch draft</p>
          <h1 className="mt-3 text-[2.7rem] leading-[1.0] tracking-[-0.05em] sm:text-[3.6rem]">{title}</h1>
          <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-bark/65">{intro}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-[0.65rem] text-bark/45">
            <span className="tag bg-paper">Last updated: {updated}</span>
            <span className="tag border-ember/20 bg-ember/10 text-[#9E2F0D]">Subject to legal review before launch</span>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="wrap max-w-4xl">
          <div className="space-y-10">{children}</div>
          <div className="mt-12 rounded-[1.5rem] border border-bark/12 bg-paper p-6">
            <p className="font-display text-xl">Questions about this policy?</p>
            <p className="mt-2 text-[0.85rem] leading-relaxed text-bark/60">
              Write to <a href="mailto:hello@sipcircle.in" className="link-underline">hello@sipcircle.in</a> or use the{' '}
              <Link href="/contact" className="link-underline">contact form</Link>. SipCircle is operated from Jaipur,
              Rajasthan, India.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[1.45rem] leading-tight tracking-[-0.03em]">{title}</h2>
      <div className="mt-3 space-y-3 text-[0.9rem] leading-relaxed text-bark/70">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5">
          <span className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-ember" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
