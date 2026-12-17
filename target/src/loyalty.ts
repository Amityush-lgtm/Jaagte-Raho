export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

/** bronze 0+, silver 1000+, gold 5000+, platinum 10000+ points. */
export function tierForPoints(points: number): LoyaltyTier {
  if (!Number.isInteger(points) || points < 0) {
    throw new RangeError(`Loyalty points must be a non-negative integer, got ${points}`);
  }
  if (points >= 10000) return 'platinum';
  if (points >= 5000) return 'gold';
  if (points >= 1000) return 'silver';
  return 'bronze';
}

const TIER_DISCOUNT: Record<LoyaltyTier, number> = {
  bronze: 0,
  silver: 3,
  gold: 5,
  platinum: 8,
};

export function loyaltyDiscountPercent(tier: LoyaltyTier): number {
  return TIER_DISCOUNT[tier];
}
