import { percentOf } from './money';
import { validateQuantity } from './validation';

/** Bulk discount: 50+ units → 10%, 10+ units → 5%, otherwise none. */
export function bulkDiscountPercent(quantity: number): number {
  if (quantity >= 50) return 10;
  if (quantity >= 10) return 5;
  return 0;
}

/** Unit price × quantity, minus the bulk discount. */
export function lineTotal(unitPriceCents: number, quantity: number): number {
  if (!Number.isInteger(unitPriceCents) || unitPriceCents < 0) {
    throw new RangeError(`Unit price must be a non-negative integer number of cents, got ${unitPriceCents}`);
  }
  validateQuantity(quantity);
  const gross = unitPriceCents * quantity;
  return gross - percentOf(gross, bulkDiscountPercent(quantity));
}
