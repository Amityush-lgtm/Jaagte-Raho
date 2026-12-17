# Decisions log

Format: date · decision · why · who.

- 2026-12-18 · `target/` was missing although PLAN.md said it was partly built; rebuilt from the spec in PLAN §6. · Repo had only PLAN.md/AGENTS.md. · Claude
- 2026-12-18 · Pin `typescript@^6` in `target/`. · TS 7 breaks Stryker (see VERIFIED V8). · Claude
- 2026-12-18 · Coupons and loyalty are both computed from the post-bulk amount; stacked coupons each apply to that amount. · This is what makes the §6 landmine real: stacked coupons + loyalty can exceed the amount, and only `clampNonNegative` in `cart.ts` stops a negative pre-tax total. · Claude
- 2026-12-18 · Non-stackable rule: if any coupon in the list is non-stackable, only the single biggest-discount coupon is used. · Simple, common retail behaviour; not specified in PLAN. · Claude
- 2026-12-18 · Tax is spread over lines in proportion to their post-bulk amount, so exempt categories stay exempt after cart-level discounts. · PLAN says tax is on the discounted amount and per category. · Claude
- 2026-12-18 · Weak tests use a few exact assertions on mid-range values to land the baseline in the 40–60% band (35.9% → 41.5%). No boundaries, error paths or stacking are tested. · AC of T1. · Claude
