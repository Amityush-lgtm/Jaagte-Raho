import { clampNonNegative, percentOf, roundCents } from './money';
import { lineTotal } from './pricing';
import { applyCoupons, type Coupon, type CouponResult } from './coupons';
import { loyaltyDiscountPercent, tierForPoints, type LoyaltyTier } from './loyalty';
import { taxFor } from './tax';
import { shippingCost } from './shipping';
import { validateQuantity, validateSku } from './validation';

export interface CartItem {
  sku: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  /** Weight of one unit. */
  weightGrams: number;
  category: string;
}

export class Cart {
  private readonly items = new Map<string, CartItem>();

  /** Adds an item. Adding a SKU that is already in the cart increases its quantity. */
  addItem(item: CartItem): void {
    validateSku(item.sku);
    validateQuantity(item.quantity);
    const existing = this.items.get(item.sku);
    if (existing) {
      const quantity = validateQuantity(existing.quantity + item.quantity);
      this.items.set(item.sku, { ...existing, quantity });
    } else {
      this.items.set(item.sku, { ...item });
    }
  }

  /** Removes a SKU. Returns false if it was not in the cart. */
  removeItem(sku: string): boolean {
    return this.items.delete(sku);
  }

  getItems(): CartItem[] {
    return [...this.items.values()];
  }

  get size(): number {
    return this.items.size;
  }
}

export interface CheckoutContext {
  region: string;
  coupons?: Coupon[];
  loyaltyPoints?: number;
  now?: Date;
}

export interface LineBreakdown {
  sku: string;
  gross: number;
  afterBulk: number;
  tax: number;
}

export interface Totals {
  lines: LineBreakdown[];
  subtotal: number;
  bulkDiscount: number;
  couponDiscount: number;
  loyaltyTier: LoyaltyTier;
  loyaltyDiscount: number;
  preTax: number;
  tax: number;
  shipping: number;
  total: number;
  freeShipping: boolean;
  coupons: CouponResult[];
}

/**
 * Pipeline: subtotal → bulk → coupons → loyalty → clamp → tax → shipping → total.
 * Coupons and loyalty are both computed from the post-bulk amount.
 */
export function computeTotals(cart: Cart, ctx: CheckoutContext): Totals {
  const items = cart.getItems();
  const now = ctx.now ?? new Date();

  const grossLines = items.map((item) => ({
    item,
    gross: item.unitPriceCents * item.quantity,
    afterBulk: lineTotal(item.unitPriceCents, item.quantity),
  }));
  const subtotal = grossLines.reduce((s, l) => s + l.gross, 0);
  const afterBulk = grossLines.reduce((s, l) => s + l.afterBulk, 0);
  const bulkDiscount = subtotal - afterBulk;

  const couponOutcome = applyCoupons(afterBulk, ctx.coupons ?? [], now);
  const loyaltyTier = tierForPoints(ctx.loyaltyPoints ?? 0);
  const loyaltyDiscount = percentOf(afterBulk, loyaltyDiscountPercent(loyaltyTier));

  const preTax = clampNonNegative(afterBulk - couponOutcome.discount - loyaltyDiscount);

  // Spread the discounted amount over the lines so each is taxed by its own category.
  const lines: LineBreakdown[] = grossLines.map((l) => {
    const share = afterBulk === 0 ? 0 : l.afterBulk / afterBulk;
    const lineTax = taxFor(roundCents(preTax * share), ctx.region, l.item.category);
    return { sku: l.item.sku, gross: l.gross, afterBulk: l.afterBulk, tax: lineTax };
  });
  const tax = lines.reduce((s, l) => s + l.tax, 0);

  const weight = items.reduce((s, i) => s + i.weightGrams * i.quantity, 0);
  const shipping = items.length === 0 ? 0 : shippingCost(preTax, weight, couponOutcome.freeShipping);

  return {
    lines,
    subtotal,
    bulkDiscount,
    couponDiscount: couponOutcome.discount,
    loyaltyTier,
    loyaltyDiscount,
    preTax,
    tax,
    shipping,
    total: preTax + tax + shipping,
    freeShipping: couponOutcome.freeShipping,
    coupons: couponOutcome.results,
  };
}
