import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("tax discounts", () => {
  test("the low income discount is rounded, without an explicit threshold", () => {
    // gross €640 (5,820 × 11 % = 640.2, rounded); discount = arr(897 − 289.6) = 607
    const result = tax2026({ otherIncome: 17420 });
    expect(result.grossTax).toBe(640);
    expect(result.lowIncomeDiscount).toBe(607);
    expect(result.taxAfterDiscount).toBe(33);
  });

  test("overseas reduction: 30 % or 40 % with a cap, before the low income discount", () => {
    const islands = tax2026({ "1AJ": 35000, residence: "I" });
    expect(islands.overseasReduction).toBe(766);
    expect(islands.lowIncomeDiscount).toBe(88);
    expect(islands.netTax).toBe(1700);
    const guyane = tax2026({ "1AJ": 35000, residence: "G" });
    expect(guyane.overseasReduction).toBe(1022);
    expect(guyane.netTax).toBe(1328);
    expect(tax2026({ otherIncome: 500000, residence: "I" }).overseasReduction).toBe(2450);
  });
});
