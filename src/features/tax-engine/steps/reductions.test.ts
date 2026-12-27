import { describe, expect, test } from "vitest";

import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { tax2026, tax2027 } from "@/features/tax-engine/test-helpers";

describe("reductions", () => {
  test("donations: 75 % up to €1,000, the excess at 66 %", () => {
    const result = tax2026({ "1AJ": 35000, "7UD": 1500 });
    expect(result.reductions).toBe(750 + 330);
    expect(result.netTax).toBe(2554 - 1080);
  });

  test("reductions are limited to the tax", () => {
    const result = tax2026({ otherIncome: 20000, otherReductions: 5000 });
    expect(result.taxAfterReductions).toBe(0);
    expect(result.netTax).toBe(0);
  });

  test("66 % donations: cap of 20 % of the taxable income, the excess is carried forward", () => {
    const result = tax2026({ "1AJ": 10000, "7UF": 5000 }); // net income 9,000 → cap 1,800
    expect(result.computedReductions).toBe(1188);
    expect(result.donationsCarriedForward).toBe(3200);
    // Past donations come before those of the year; what is left of the oldest ones (7XS) is lost
    const other = tax2026({ "1AJ": 10000, "7XS": 3000, "7UF": 1000 });
    expect(other.computedReductions).toBe(1188);
    expect(other.donationsCarriedForward).toBe(1000);
  });

  test("75 % donations: cap of €2,000 with those of the end of 2025 (7UQ), tax year 2026", () => {
    const result = tax2026({ "1AJ": 50000, "7UD": 1500, "7UQ": 1500 });
    expect(result.reductionBreakdown.donations75).toBe(1500);
    expect(result.reductionBreakdown.donations66).toBe(660);
  });

  test("2027: 75 % donations up to €2,000, Chambord (7UQ) up to €1,000", () => {
    const result = tax2027({ "1AJ": 50000, "7UD": 2500, "7UQ": 1500 });
    expect(result.reductionBreakdown.donations75).toBe(1500);
    expect(result.reductionBreakdown.chambord).toBe(750);
    expect(result.reductionBreakdown.donations66).toBe(660);
  });

  test("2027: no more reduction for schooling costs (LF 2027 art. 3)", () => {
    expect(tax2027({ "1AJ": 50000, "0CF": 2, "7EA": 1, "7EC": 1 }).reductions).toBe(0);
  });

  test("nursing home, survivor annuity, schooling", () => {
    const result = tax2026({
      "1AJ": 50000,
      "0CF": 1,
      "7CD": 12000,
      "7GZ": 3000,
      "7EC": 1,
      "7EB": 1,
    });
    expect(result.reductionBreakdown.nursingHome).toBe(2500);
    expect(result.reductionBreakdown.survivorAnnuity).toBe(456); // cap 1,525 + 300
    expect(result.reductionBreakdown.schooling).toBe(184); // 153 + 61 / 2
  });

  test("compensatory allowance: cap of €30,500, in proportion to the total decided", () => {
    const reductionFor = (answers: Partial<HouseholdAnswers>) =>
      tax2026({ "1AJ": 80000, ...answers }).reductionBreakdown.compensatoryAllowance;
    expect(reductionFor({ "7WN": 40000, "7WO": 40000 })).toBe(7625);
    expect(reductionFor({ "7WN": 10000, "7WO": 61000 })).toBe(1250);
    expect(reductionFor({ "7WP": 8000 })).toBe(2000);
  });

  test("Loc'Avantages: rents × rate of the box, within the tax", () => {
    const result = tax2026({ "1AJ": 80000, "7BK": 10000, "7BO": 2000 });
    expect(result.reductionBreakdown.rentalScheme).toBe(2800);
    const other = tax2026({ "1AJ": 20000, "7AM": 100000 });
    expect(other.reductionBreakdown.rentalScheme).toBe(other.taxAfterDiscount);
    expect(other.taxAfterReductions).toBe(0);
  });
});
