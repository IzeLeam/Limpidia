import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("net tax", () => {
  test("a tax between 0 and €61 is not collected", () => {
    // gross = 5,820 × 11 % = 640.2; discount = 897 − 45.25 % × 640.2 = 607.5; €32.9 left
    const result = tax2026({ otherIncome: 17420 });
    expect(result.taxAfterDiscount > 0 && result.taxAfterDiscount < 61).toBe(true);
    expect(result.uncollectedTax).toBe(33);
    expect(result.netTax).toBe(0);
  });

  test("the credit on foreign securities (2AB) is limited to the tax", () => {
    expect(tax2026({ "1AJ": 35000, "2AB": 300 }).netTax).toBe(2554 - 300);
    const result = tax2026({ "1AJ": 35000, "2AB": 5000 });
    expect(result.foreignSecuritiesCredit).toBe(2554);
    expect(result.netTax).toBe(0);
  });

  test("after a credit, a tax under €12 is not collected", () => {
    // €445.1 after the discount; €440 of credit → €5.1 left
    const result = tax2026({ otherIncome: 20000, "7DB": 880 });
    expect(result.netTax).toBe(0);
  });

  test("balance after the tax withheld at source", () => {
    const result = tax2026({ "1AJ": 35000, "8HV": 2000 });
    expect(result.balance).toBe(554);
    const other = tax2026({ "1AJ": 35000, "8HV": 3000, "8EA": 100 });
    expect(other.balance).toBe(2554 - 3000 + 100);
  });
});
