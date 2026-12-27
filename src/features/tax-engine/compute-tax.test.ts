import { describe, expect, test } from "vitest";

import { computeTax } from "./compute-tax";
import { tax2026, tax2027 } from "./test-helpers";

describe("computeTax", () => {
  test("single, €35,000 of wages", () => {
    const result = tax2026({ "1AJ": 35000 });
    expect(result.members[0].deduction).toBe(3500);
    expect(result.taxableIncome).toBe(31500);
    expect(result.shares).toBe(1);
    expect(result.grossTax).toBe(2554);
    expect(result.lowIncomeDiscount).toBe(0);
    expect(result.netTax).toBe(2554);
    expect(result.marginalRate).toBe(30);
  });

  test("couple, 2 children, €60,000 of other income", () => {
    const result = tax2026({ familyStatus: "M", "0CF": 2, otherIncome: 60000 });
    expect(result.shares).toBe(3);
    expect(result.incomePerShare).toBe(20000);
    expect(result.scaleTax).toBe(2772);
    expect(result.uncappedReferenceTax).toBe(594);
    expect(result.capEffect).toBe(0);
    expect(result.lowIncomeDiscount).toBe(229);
    expect(result.netTax).toBe(2543);
    expect(result.marginalRate).toBe(11);
  });

  test("single parent, 1 child, €100,000", () => {
    const result = tax2026({ "0CF": 1, "0BT": true, otherIncome: 100000 });
    expect(result.shares).toBe(2);
    expect(result.scaleTax).toBe(16208);
    expect(result.cap).toBe(4262);
    expect(result.uncappedReferenceTax).toBe(20539);
    expect(result.capEffect).toBe(4331);
    expect(result.grossTax).toBe(20539);
    expect(result.lowIncomeDiscount).toBe(0);
    expect(result.netTax).toBe(20539);
    // Code M (res-ser2 PLAFQF, chap-52 WTXMARJ): with a capped family quotient, the marginal rate is read on the base shares
    expect(result.marginalRate).toBe(41);
  });

  test("single, €13,000: the discount cancels the tax", () => {
    const result = tax2026({ otherIncome: 13000 });
    expect(result.grossTax).toBe(154);
    expect(result.lowIncomeDiscount).toBe(154);
    expect(result.netTax).toBe(0);
  });

  test("2027: scale raised by 2.2 %", () => {
    const result = tax2027({ "1AJ": 35000 });
    expect(result.provisional).toBe(true);
    expect(result.taxableIncome).toBe(31500);
    // (30,230 − 11,855) × 11 % + (31,500 − 30,230) × 30 % = 2,402.25
    expect(result.netTax).toBe(2402);
  });

  test("2027: low income discount and family quotient cap", () => {
    const result = tax2027({ familyStatus: "M", "0CF": 2, otherIncome: 60000 });
    // 20,000 per share: (20,000 − 11,855) × 11 % × 3 = 2,687.85 → 2,688; reference on 2 shares − 2 × 1,847
    expect(result.scaleTax).toBe(2688);
    expect(result.cap).toBe(3694);
    // discount = arr(1,513 − 45.25 % × 2,688) = arr(296.68) = 297
    expect(result.lowIncomeDiscount).toBe(297);
    expect(result.netTax).toBe(2391);
  });

  test("refuses a tax year without parameters", () => {
    expect(() => computeTax({}, "1999")).toThrow("Unknown tax year: 1999");
  });
});
