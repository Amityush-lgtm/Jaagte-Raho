import { describe, expect, it } from 'vitest';
import { clampNonNegative, formatCents, percentOf, roundCents } from '../src/money';

describe('money', () => {
  it('rounds cents', () => {
    expect(roundCents(1234.2)).toBe(1234);
  });

  it('takes a percentage', () => {
    expect(percentOf(10000, 20)).toBeGreaterThan(0);
  });

  it('clamps', () => {
    expect(clampNonNegative(500)).toBe(500);
  });

  it('formats', () => {
    expect(formatCents(1999)).toContain('$');
  });
});
