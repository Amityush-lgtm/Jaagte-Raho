import { percentOf } from './money';

export type CouponType = 'percent' | 'fixed' | 'freeShipping';

export interface Coupon {
  code: string;
  type: CouponType;
  /** Percent (0..100) for `percent`, cents for `fixed`, ignored for `freeShipping`. */
  value: number;
  /** Minimum subtotal in cents; inclusive. */
  minSpend?: number;
  /** The coupon is expired from this instant on. */
  expiresAt?: Date;
  /** Upper bound on the discount, in cents. */
  maxDiscount?: number;
  /** Can be combined with other coupons. */
  stackable?: boolean;
}

export interface CouponResult {
  code: string;
  applied: boolean;
  discount: number;
  freeShipping: boolean;
  reason?: 'expired' | 'min_spend';
}

/** Apply one coupon to a subtotal (cents). The discount never exceeds the subtotal. */
export function applyCoupon(subtotalCents: number, coupon: Coupon, now: Date): CouponResult {
  const notApplied = (reason: CouponResult['reason']): CouponResult => ({
    code: coupon.code,
    applied: false,
    discount: 0,
    freeShipping: false,
    reason,
  });

  if (coupon.expiresAt !== undefined && now.getTime() >= coupon.expiresAt.getTime()) {
    return notApplied('expired');
  }
  if (coupon.minSpend !== undefined && subtotalCents < coupon.minSpend) {
    return notApplied('min_spend');
  }

  let discount = 0;
  let freeShipping = false;
  switch (coupon.type) {
    case 'percent':
      discount = percentOf(subtotalCents, coupon.value);
      break;
    case 'fixed':
      discount = coupon.value;
      break;
    case 'freeShipping':
      freeShipping = true;
      break;
  }

  if (coupon.maxDiscount !== undefined) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(discount, subtotalCents);

  return { code: coupon.code, applied: true, discount, freeShipping };
}

export interface CouponsResult {
  discount: number;
  freeShipping: boolean;
  results: CouponResult[];
}

/**
 * Apply several coupons to the same subtotal.
 * If every coupon is stackable, each is applied against the subtotal and the discounts add up.
 * Otherwise only the single coupon with the biggest discount is used.
 */
export function applyCoupons(subtotalCents: number, coupons: Coupon[], now: Date): CouponsResult {
  const results = coupons.map((c) => applyCoupon(subtotalCents, c, now));
  const applied = results.filter((r) => r.applied);
  const allStackable = coupons.every((c) => c.stackable === true);

  const chosen = allStackable
    ? applied
    : [...applied].sort((a, b) => b.discount - a.discount).slice(0, 1);

  return {
    discount: chosen.reduce((sum, r) => sum + r.discount, 0),
    freeShipping: chosen.some((r) => r.freeShipping),
    results,
  };
}
