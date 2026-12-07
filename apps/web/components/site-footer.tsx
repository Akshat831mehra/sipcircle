import Link from 'next/link';
import { LogoMark, Wordmark } from './logo';
import { Bean } from './coffee-art';

const columns = [
  {
    title: 'Discover',
    links: [
      { href: '/cafes', label: 'Jaipur cafés' },
      { href: '/memberships', label: 'Memberships' },
      { href: '/#how-it-works', label: 'How it works' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'SipCircle',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/account', label: 'My account' },
      { href: '/partner', label: 'Partner with us' },
      { href: '/contact', label: 'Contact' },
      { href: '/legal/refunds', label: 'Refund policy' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/legal/terms', label: 'Terms of use' },
      { href: '/legal/privacy', label: 'Privacy policy' },
      { href: '/legal/refunds', label: 'Cancellations' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-espresso text-paper">
      <div className="wrap pb-10 pt-16">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-9" />
              <Wordmark className="text-paper" />
            </div>
            <p className="mt-5 max-w-sm font-display text-2xl leading-snug tracking-tight text-paper/90">
              One membership. Multiple cafés. One Jaipur coffee community.
            </p>
            <div className="mt-7 flex items-center gap-4">
              <Bean className="h-8 w-6 text-caramel" />
              <p className="text-[0.7rem] uppercase tracking-[0.18em] text-paper/40">
                Brewed in Jaipur, Rajasthan
              </p>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-paper/40">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[0.88rem] text-paper/75 transition-colors hover:text-paper">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-paper/12 pt-6 text-[0.7rem] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SipCircle. All rights reserved.</p>
          <p className="max-w-2xl sm:text-right">
            Preview environment. Café profiles, reviews and member activity shown on this site are fictional demo data,
            not confirmed partnerships.
          </p>
        </div>
      </div>
    </footer>
  );
}
