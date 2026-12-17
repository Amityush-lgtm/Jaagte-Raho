import { describe, expect, it } from 'vitest';
import { validateQuantity, validateSku } from '../src/validation';

describe('validation', () => {
  it('accepts a normal quantity', () => {
    expect(validateQuantity(5)).toBe(5);
  });

  it('accepts a normal sku', () => {
    expect(validateSku('ABC-1234')).toBeDefined();
  });
});
