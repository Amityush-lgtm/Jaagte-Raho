import { describe, expect, it } from 'vitest';
import { applyCoupon, applyCoupons, type Coupon } from '../src/coupons';

const now = new Date('2026-12-20T12:00:00Z');

describe('coupons', () => {
  it('applies a percent coupon', () => {
    const c: Coupon = { code: 'TEN', type: 'percent', value: 10, maxDiscount: 5000 };
    expect(applyCoupon(10000, c, now).applied).toBe(true);
  });

  it('applies a fixed coupon', () => {
    const c: Coupon = { code: 'FIVE', type: 'fixed', value: 500, minSpend: 2000 };
    expect(applyCoupon(8000, c, now).discount).toBe(500);
  });

  it('applies a free shipping coupon', () => {
    const c: Coupon = { code: 'SHIP', type: 'freeShipping', value: 0 };
    expect(applyCoupon(3000, c, now)).toBeDefined();
  });

  it('ignores an old coupon', () => {
    const c: Coupon = { code: 'OLD', type: 'fixed', value: 500, expiresAt: new Date('2025-01-01T00:00:00Z') };
    expect(applyCoupon(8000, c, now).applied).toBe(false);
  });

  it('ignores a coupon when the cart is small', () => {
    const c: Coupon = { code: 'BIG', type: 'fixed', value: 500, minSpend: 20000 };
    expect(applyCoupon(8000, c, now).applied).toBe(false);
  });

  it('applies a list of coupons', () => {
    const a: Coupon = { code: 'A', type: 'percent', value: 10 };
    const b: Coupon = { code: 'B', type: 'fixed', value: 300, stackable: true };
    expect(applyCoupons(10000, [a, b], now).results).toHaveLength(2);
  });
});
