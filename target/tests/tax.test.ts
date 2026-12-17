import { describe, expect, it } from 'vitest';
import { taxFor } from '../src/tax';

describe('tax', () => {
  it('taxes california', () => {
    expect(taxFor(10000, 'US-CA', 'electronics')).toBe(725);
  });

  it('handles groceries', () => {
    expect(taxFor(10000, 'US-NY', 'grocery')).toBeDefined();
  });
});
