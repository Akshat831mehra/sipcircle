/** All money in this codebase is integer paise. Never use floats for money. */
export const PAISE_PER_RUPEE = 100;

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * PAISE_PER_RUPEE);
}

export function formatPaise(paise: number): string {
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(Math.round(paise));
  const rupees = Math.floor(abs / PAISE_PER_RUPEE);
  const rest = abs % PAISE_PER_RUPEE;
  const grouped = rupees.toLocaleString('en-IN');
  return `${sign}₹${grouped}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}

/** Platform fee on a café payout, in paise, using basis points. */
export function commissionOn(amountPaise: number, bps: number): number {
  if (bps <= 0) return 0;
  return Math.round((amountPaise * bps) / 10_000);
}

export function remainingPercent(remaining: number, granted: number): number {
  if (granted <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((remaining / granted) * 100)));
}
