export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;
const SKU_PATTERN = /^[A-Z]{3}-\d{4}$/;

/** Quantity must be an integer from 1 to 99 inclusive. */
export function validateQuantity(quantity: number): number {
  if (!Number.isInteger(quantity)) {
    throw new TypeError(`Quantity must be a whole number, got ${quantity}`);
  }
  if (quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    throw new RangeError(`Quantity must be between ${MIN_QUANTITY} and ${MAX_QUANTITY}, got ${quantity}`);
  }
  return quantity;
}

/** SKU format: three capital letters, a dash, four digits (e.g. "ABC-1234"). */
export function validateSku(sku: string): string {
  if (!SKU_PATTERN.test(sku)) {
    throw new Error(`Invalid SKU "${sku}": expected format ABC-1234`);
  }
  return sku;
}
