import type { Metadata } from 'next';
import { AccountConsole } from '@/components/account-console';

export const metadata: Metadata = {
  title: 'My account',
  description: 'Manage your SipCircle membership, credits and redemption codes.',
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ cafe?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawSlug = Array.isArray(params.cafe) ? params.cafe[0] : params.cafe;
  const initialCafeSlug = rawSlug && /^[a-z0-9-]+$/.test(rawSlug) ? rawSlug : null;
  return <AccountConsole initialCafeSlug={initialCafeSlug} />;
}
