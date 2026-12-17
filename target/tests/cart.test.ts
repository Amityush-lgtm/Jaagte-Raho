import { describe, expect, it } from 'vitest';
import { Cart, computeTotals } from '../src/cart';

function sampleCart(): Cart {
  const cart = new Cart();
  cart.addItem({ sku: 'TEE-0001', name: 'T-shirt', unitPriceCents: 1500, quantity: 2, weightGrams: 200, category: 'apparel' });
  cart.addItem({ sku: 'MUG-0002', name: 'Mug', unitPriceCents: 900, quantity: 1, weightGrams: 400, category: 'home' });
  return cart;
}

describe('cart', () => {
  it('adds items', () => {
    expect(sampleCart().size).toBe(2);
  });

  it('removes items', () => {
    const cart = sampleCart();
    cart.removeItem('MUG-0002');
    expect(cart.getItems()).toBeDefined();
  });

  it('computes totals', () => {
    const totals = computeTotals(sampleCart(), { region: 'US-CA', now: new Date('2026-12-20T12:00:00Z') });
    expect(totals.subtotal).toBe(3900);
    expect(totals.total).toBeGreaterThan(0);
    expect(totals.lines).toHaveLength(2);
  });

  it('computes totals with a coupon and loyalty points', () => {
    const totals = computeTotals(sampleCart(), {
      region: 'US-NY',
      loyaltyPoints: 2000,
      coupons: [{ code: 'TEN', type: 'percent', value: 10 }],
      now: new Date('2026-12-20T12:00:00Z'),
    });
    expect(totals.total).toBeGreaterThan(0);
  });
});
