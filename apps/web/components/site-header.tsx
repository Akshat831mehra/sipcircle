import Link from 'next/link';
import { Logo } from './logo';
import { ArrowUpRight } from './coffee-art';
import { NotificationBell } from './notification-bell';

const links = [
  { href: '/cafes', label: 'Cafés' },
  { href: '/memberships', label: 'Memberships' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/partner', label: 'For cafés' },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50">
      <div className="bg-espresso text-paper">
        <div className="wrap flex h-8 items-center justify-center gap-2 whitespace-nowrap text-[0.58rem] font-medium uppercase tracking-[0.14em] sm:text-[0.65rem] sm:tracking-[0.18em]">
          <span className="hidden h-1 w-1 rounded-full bg-ember sm:block" />
          <span className="hidden sm:inline">Jaipur-first</span>
          <span className="hidden text-paper/35 sm:inline">/</span>
          <span>Founding café applications open</span>
          <Link href="/partner" className="link-underline hidden text-paper/80 hover:text-paper sm:inline">
            Apply
          </Link>
        </div>
      </div>

      <div className="border-b border-bark/10 bg-cream/85 backdrop-blur-xl">
        <div className="wrap flex h-[70px] items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[0.84rem] font-medium text-bark/75 transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <NotificationBell />
            <Link href="/account" className="text-[0.8rem] font-medium text-bark/60 transition-colors hover:text-ink">
              My account
            </Link>
            <Link href="/memberships" className="btn btn-dark !py-2.5 text-[0.8rem]">
              Join the club
              <ArrowUpRight />
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <NotificationBell />
            <details className="group relative">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-bark/20 [&::-webkit-details-marker]:hidden">
              <span className="sr-only">Open menu</span>
              <span className="flex flex-col gap-1.5">
                <span className="block h-[1.5px] w-5 bg-espresso transition-transform group-open:translate-y-[7px] group-open:rotate-45" />
                <span className="block h-[1.5px] w-5 bg-espresso transition-opacity group-open:opacity-0" />
                <span className="block h-[1.5px] w-5 bg-espresso transition-transform group-open:-translate-y-[7px] group-open:-rotate-45" />
              </span>
            </summary>
            <div className="absolute inset-x-0 top-full border-b border-bark/10 bg-paper shadow-xl">
              <nav className="wrap flex flex-col gap-1 py-5" aria-label="Mobile navigation">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-xl px-3 py-3 text-lg font-medium hover:bg-cream"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="mt-3 flex flex-col gap-2 border-t border-bark/10 pt-4">
                  <Link href="/memberships" className="btn btn-dark w-full">
                    Join the club <ArrowUpRight />
                  </Link>
                  <Link href="/account" className="btn btn-outline w-full">
                    My account
                  </Link>
                </div>
              </nav>
            </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}
