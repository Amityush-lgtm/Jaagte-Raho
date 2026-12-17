import { roundCents } from './money';

/** Tax rates in basis points (1 bps = 0.01%). */
export const REGION_RATES_BPS: Readonly<Record<string, number>> = {
  'US-CA': 725,
  'US-NY': 400,
  'US-TX': 625,
  'EU-DE': 1900,
  'EU-FR': 2000,
};

export const EXEMPT_CATEGORIES: ReadonlySet<string> = new Set(['grocery', 'book']);

/** Tax on an already-discounted amount (cents). Unknown regions are taxed at 0. */
export function taxFor(amountCents: number, region: string, category: string): number {
  if (EXEMPT_CATEGORIES.has(category)) return 0;
  const rateBps = REGION_RATES_BPS[region] ?? 0;
  return roundCents((amountCents * rateBps) / 10000);
}
