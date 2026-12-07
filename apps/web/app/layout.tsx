import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'SipCircle — Jaipur’s multi-café coffee membership',
    template: '%s · SipCircle',
  },
  description:
    'One membership. Multiple cafés. Endless coffee discoveries. SipCircle is Jaipur’s coffee club: ten speciality coffees a month, redeemable across the city’s best independent cafés.',
  keywords: [
    'coffee membership Jaipur',
    'best cafés in Jaipur',
    'coffee shops in Jaipur',
    'coffee subscription Jaipur',
    'speciality coffee Jaipur',
    'multi-café coffee pass',
    'SipCircle Jaipur',
  ],
  applicationName: 'SipCircle',
  authors: [{ name: 'SipCircle' }],
  creator: 'SipCircle',
  category: 'Food & Drink',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE.url,
    siteName: 'SipCircle',
    title: 'Jaipur, meet your new coffee addiction.',
    description:
      'One membership. Multiple cafés. Endless coffee discoveries. Join Jaipur’s coffee club — founding memberships are opening soon.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jaipur, meet your new coffee addiction.',
    description: 'One membership. Multiple cafés. Endless coffee discoveries. SipCircle, Jaipur.',
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  themeColor: '#F3EADB',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Inter:wght@300..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-espresso focus:px-5 focus:py-3 focus:text-sm focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
