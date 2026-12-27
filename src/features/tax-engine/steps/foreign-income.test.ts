import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("foreign income", () => {
  test("foreign rents (4BK): credit equal to the French tax", () => {
    // taxable income 31,500 + 7,000; tax 4,654; credit 4,654 × 7,000 / 38,500
    expect(tax2026({ "1AJ": 35000, "4BE": 10000, "4BK": 10000 }).foreignIncomeCredit).toBe(846);
  });

  test("foreign wages with a credit equal to the French tax", () => {
    const result = tax2026({ "1AF": 30000 });
    expect(result.taxableIncome).toBe(27000);
    expect(result.foreignIncomeCredit).toBe(1694);
    expect(result.netTax).toBe(0);
    // 1AF gets the remainder of the allowance
    const other = tax2026({ "1AJ": 30000, "1AF": 10000 });
    expect(other.grossTax).toBe(3904);
    expect(other.foreignIncomeCredit).toBe(976);
    expect(other.netTax).toBe(2928);
  });

  test("foreign pensions with a credit equal to the French tax", () => {
    const result = tax2026({ "1AL": 20000 });
    expect(result.foreignIncomeCredit).toBe(704);
    expect(result.netTax).toBe(0);
    expect(tax2026({ "1AM": 20000 }).netTax).toBe(126);
  });
});
