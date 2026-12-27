import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("taxable income", () => {
  test("attached married children (0DN): allowance per person", () => {
    const result = tax2026({ "0DN": 2, otherIncome: 30000 });
    expect(result.marriedChildrenAllowance).toBe(13710);
    expect(result.taxableIncome).toBe(30000 - 13710);
    expect(result.shares).toBe(1);
  });

  test("senior allowance depending on the income", () => {
    expect(tax2026({ "0DA": 1955, otherIncome: 17000 }).seniorAllowance).toBe(2822);
    expect(tax2026({ "0DA": 1955, otherIncome: 20000 }).seniorAllowance).toBe(1411);
    expect(tax2026({ "0DA": 1955, otherIncome: 30000 }).seniorAllowance).toBe(0);
    expect(tax2026({ "0DA": 1961, otherIncome: 17000 }).seniorAllowance).toBe(0);
    expect(
      tax2026({ familyStatus: "M", "0DA": 1950, "0DB": 1955, otherIncome: 17000 }).seniorAllowance,
    ).toBe(5644);
  });

  test("the senior allowance is assessed after the deductions", () => {
    const result = tax2026({ "0DA": 1955, otherIncome: 19000, "6DE": 1500 });
    expect(result.netGlobalIncome).toBe(17500);
    expect(result.seniorAllowance).toBe(2822);
    expect(result.taxableIncome).toBe(14678);
  });
});
