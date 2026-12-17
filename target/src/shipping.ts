export const FREE_SHIPPING_THRESHOLD = 5000;

/**
 * Shipping cost in cents. Free when the discounted subtotal is at least $50.00
 * or a free-shipping coupon applies. Otherwise priced by weight.
 */
export function shippingCost(subtotalAfterDiscountCents: number, weightGrams: number, freeShippingCoupon: boolean): number {
  if (weightGrams < 0) {
    throw new RangeError(`Weight must not be negative, got ${weightGrams}`);
  }
  if (freeShippingCoupon || subtotalAfterDiscountCents >= FREE_SHIPPING_THRESHOLD) return 0;
  if (weightGrams <= 500) return 499;
  if (weightGrams <= 2000) return 899;
  return 1499;
}
