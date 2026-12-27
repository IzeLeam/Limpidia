import { describe, expect, test } from "vitest";

import { tax2026, tax2027 } from "@/features/tax-engine/test-helpers";

describe("global income", () => {
  test("deductible CSG: taken off the income, not added to the reference income", () => {
    const result = tax2026({ "1AJ": 30000, "6DE": 1000 });
    expect(result.taxableIncome).toBe(26000);
    expect(result.referenceIncome).toBe(26000);
  });

  test("alimony: 25 % more when set before 2006, cap per adult child", () => {
    expect(tax2026({ "1AJ": 30000, "6EL": 8000 }).alimonyPaid).toBe(6855);
    expect(tax2026({ "1AJ": 30000, "6GI": 6000 }).alimonyPaid).toBe(6855);
    const result = tax2026({ "1AJ": 30000, "6GI": 4000, "6EM": 8000 });
    expect(result.alimonyPaid).toBe(11855);
    expect(result.taxableIncome).toBe(15145);
    // other alimony: no legal cap, increased when set before 2006
    expect(tax2026({ "1AJ": 30000, "6GP": 4000, "6GU": 10000 }).alimonyPaid).toBe(15000);
  });

  test("deductions stop at the income, in the order of the code M", () => {
    const result = tax2026({ "1AJ": 10000, "6DE": 500, "6GU": 20000 });
    expect(result.deductibleCsg).toBe(500);
    expect(result.alimonyPaid).toBe(8500);
    expect(result.taxableIncome).toBe(0);
  });

  test("miscellaneous deductions and historic buildings", () => {
    expect(tax2026({ "1AJ": 30000, "6DD": 1000, "6DG": 2000 }).taxableIncome).toBe(24000);
  });

  test("2027: cap per adult child (€7,006, LF 2027 art. 2)", () => {
    expect(tax2027({ "1AJ": 30000, "6EL": 8000 }).alimonyPaid).toBe(7006);
  });
});
