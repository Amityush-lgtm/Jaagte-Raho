/** All money is integer cents. */

/** Round to whole cents, half away from zero (2.5 → 3, -2.5 → -3). */
export function roundCents(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`roundCents: value must be finite, got ${value}`);
  }
  const rounded = Math.sign(value) * Math.round(Math.abs(value));
  return rounded === 0 ? 0 : rounded;
}

/** `percent`% of `amountCents`, rounded to cents. `percent` must be 0..100. */
export function percentOf(amountCents: number, percent: number): number {
  if (percent < 0 || percent > 100) {
    throw new RangeError(`percentOf: percent must be between 0 and 100, got ${percent}`);
  }
  return roundCents((amountCents * percent) / 100);
}

/** Negative amounts become 0. */
export function clampNonNegative(amountCents: number): number {
  return amountCents < 0 ? 0 : amountCents;
}

/** 123456 → "$1,234.56", -5 → "-$0.05". */
export function formatCents(amountCents: number): string {
  const sign = amountCents < 0 ? '-' : '';
  const abs = Math.abs(amountCents);
  const dollars = Math.floor(abs / 100).toLocaleString('en-US');
  const cents = String(abs % 100).padStart(2, '0');
  return `${sign}$${dollars}.${cents}`;
}
