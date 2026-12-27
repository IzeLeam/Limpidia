import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("wages", () => {
  test("€3,000 of wages: minimum allowance", () => {
    const result = tax2026({ "1AJ": 3000 });
    expect(result.members[0].deduction).toBe(509);
    expect(result.taxableIncome).toBe(2491);
    expect(result.netTax).toBe(0);
  });

  test("€200,000 of wages: capped allowance", () => {
    expect(tax2026({ "1AJ": 200000 }).members[0].deduction).toBe(14555);
  });

  test("the second declarant's wages are ignored for a single person", () => {
    expect(tax2026({ "1BJ": 50000 }).taxableIncome).toBe(0);
  });

  test("the 10 % allowance is rounded to the euro", () => {
    expect(tax2026({ "1AJ": 35005 }).members[0].deduction).toBe(3501);
  });

  test("actual expenses only count above the 10 % allowance", () => {
    const result = tax2026({ "1AJ": 30000, "1AK": 4000 });
    expect(result.members[0].deduction).toBe(4000);
    expect(result.members[0].actualExpenses).toBe(true);
    expect(result.taxableIncome).toBe(26000);
    const other = tax2026({ "1AJ": 30000, "1AK": 2000 });
    expect(other.members[0].deduction).toBe(3000);
    expect(other.members[0].actualExpenses).toBe(false);
  });

  test("unemployment benefits and wages share the same allowance", () => {
    expect(tax2026({ "1AJ": 10000, "1AP": 5000 }).taxableIncome).toBe(13500);
    expect(tax2026({ "1AP": 3000 }).taxableIncome).toBe(2491);
    expect(tax2026({ "1AA": 4000, "1GF": 6000 }).taxableIncome).toBe(9000);
  });

  test("dependants have their own allowance", () => {
    const result = tax2026({ "0CF": 2, "1CJ": 8000, "1DJ": 3000 });
    expect(result.members[2].deduction).toBe(800);
    expect(result.members[3].deduction).toBe(509);
    expect(result.taxableIncome).toBe(7200 + 2491);
  });

  test("overtime: taxable above €7,500, the exempt part goes to the reference income", () => {
    const result = tax2026({ "1AJ": 30000, "1GH": 9000 });
    expect(result.members[0].grossWages).toBe(31500);
    expect(result.taxableIncome).toBe(28350);
    // exempt overtime alone: reference income = 7,000 − 10 %
    const other = tax2026({ "1GH": 7000 });
    expect(other.taxableIncome).toBe(0);
    expect(other.referenceIncome).toBe(6300);
    // capped allowance: the part is cut to the cent, then rounded (XHSUP)
    const capped = tax2026({ "1AJ": 150000, "1GH": 7500 });
    expect(capped.taxableIncome).toBe(135445);
    expect(capped.referenceIncome).toBe(135445 + 6807);
  });

  test("prime de partage de la valeur: exempt up to €3,000, doubled with box V", () => {
    expect(tax2026({ "1AJ": 30000, "1AD": 5000 }).taxableIncome).toBe(28800);
    expect(tax2026({ "1AJ": 30000, "1AD": 5000, "1AV": true }).taxableIncome).toBe(27000);
  });

  test("exempt tips only go to the reference income", () => {
    const result = tax2026({ "1PB": 1000 });
    expect(result.taxableIncome).toBe(0);
    expect(result.referenceIncome).toBe(491);
  });
});
