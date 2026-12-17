import { describe, expect, it } from 'vitest';
import { shippingCost } from '../src/shipping';

describe('shipping', () => {
  it('charges for a light parcel', () => {
    expect(shippingCost(1000, 200, false)).toBe(499);
  });

  it('charges for a medium parcel', () => {
    expect(shippingCost(1000, 1200, false)).toBe(899);
  });

  it('charges for a heavy parcel', () => {
    expect(shippingCost(1000, 9000, false)).toBe(1499);
  });

  it('is free for big orders', () => {
    expect(shippingCost(20000, 9000, false)).toBe(0);
  });
});
