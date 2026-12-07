export const CITY = 'Jaipur';

/** Launch localities. Adding a locality here makes it selectable in onboarding. */
export const JAIPUR_LOCALITIES = [
  'C-Scheme',
  'Malviya Nagar',
  'Vaishali Nagar',
  'Raja Park',
  'Mansarovar',
  'Jagatpura',
  'Tonk Road',
  'Civil Lines',
  'MI Road',
  'Bani Park',
  'Shyam Nagar',
  'Nirman Nagar',
] as const;

export type JaipurLocality = (typeof JAIPUR_LOCALITIES)[number];

export function isJaipurLocality(value: string): value is JaipurLocality {
  return (JAIPUR_LOCALITIES as readonly string[]).includes(value);
}

/** Start of the current day in Asia/Kolkata (UTC+5:30), as a UTC instant. */
export function startOfIstDay(reference = new Date()): Date {
  const ist = new Date(reference.getTime() + 330 * 60_000);
  return new Date(
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - 330 * 60_000,
  );
}

export function startOfIstMonth(reference = new Date()): Date {
  const ist = new Date(reference.getTime() + 330 * 60_000);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - 330 * 60_000);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

/** YYYY-MM-DD in IST — used for chart buckets. */
export function istDateKey(date: Date): string {
  return new Date(date.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}
