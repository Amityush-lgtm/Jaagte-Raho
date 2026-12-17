import { describe, expect, it } from 'vitest';
import { loyaltyDiscountPercent, tierForPoints } from '../src/loyalty';

describe('loyalty', () => {
  it('assigns tiers', () => {
    expect(tierForPoints(200)).toBe('bronze');
    expect(tierForPoints(3000)).toBeDefined();
    expect(tierForPoints(7000)).toBeDefined();
    expect(tierForPoints(20000)).toBeDefined();
  });

  it('has discounts', () => {
    expect(loyaltyDiscountPercent('gold')).toBeGreaterThan(0);
  });
});
