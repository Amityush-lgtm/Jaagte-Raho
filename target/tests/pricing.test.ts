import { describe, expect, it } from 'vitest';
import { bulkDiscountPercent, lineTotal } from '../src/pricing';

describe('pricing', () => {
  it('computes a line total', () => {
    expect(lineTotal(1000, 3)).toBe(3000);
  });

  it('gives bulk discounts for big orders', () => {
    expect(bulkDiscountPercent(25)).toBe(5);
    expect(bulkDiscountPercent(70)).toBe(10);
  });
});
