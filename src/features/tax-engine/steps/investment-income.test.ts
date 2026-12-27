import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("investment income", () => {
  test("flat tax: 12.8 % added after the scale", () => {
    const result = tax2026({ "1AJ": 35000, "2DC": 1000 });
    expect(result.flatTax).toBe(128);
    expect(result.netTax).toBe(2554 + 128);
    // At the scale: €600 (after 40 %) taxed at 30 % → €2,734, so the flat tax is better
    expect(result.taxWithOtherOption).toBe(2734);
  });

  test("scale option: 40 % allowance and low income discount, better for a small income", () => {
    const result = tax2026({ otherIncome: 13000, "2DC": 1000, "2OP": true });
    expect(result.dividendAllowance).toBe(400);
    expect(result.taxableIncome).toBe(13600);
    expect(result.netTax).toBe(0);
    expect(result.taxWithOtherOption).toBe(128);
  });

  test("life insurance: €4,600 allowance on 2CH, 2DH, 2VV then 2WW; flat tax of 7.5 % and 12.8 %", () => {
    const result = tax2026({ "2CH": 3000, "2DH": 1000, "2VV": 2000, "2WW": 5000 });
    expect(result.lifeInsuranceAllowance).toBe(4600);
    expect(result.investmentIncomeAtScale).toBe(0);
    expect(result.flatTax).toBe(745); // 5,000 × 12.8 % + 1,400 × 7.5 %
    expect(result.lifeInsuranceCredit).toBe(75); // prélèvement libératoire given back on the allowance used by 2DH
    expect(result.referenceIncome).toBe(7400);
    expect(tax2026({ familyStatus: "M", "2WW": 10000 }).flatTax).toBe(102); // €9,200 for a couple
  });

  test("life insurance before 2017 (2CH): always at the scale, after the allowance", () => {
    const result = tax2026({ "2CH": 6000 });
    expect(result.investmentIncomeAtScale).toBe(1400);
    expect(result.grossIncome).toBe(1400);
    expect(result.flatTax).toBe(0);
  });

  test("box 2OP: expenses then past losses, oldest first", () => {
    const result = tax2026({
      "2DC": 1000,
      "2TR": 500,
      "2CA": 100,
      "2AA": 200,
      "2AL": 2000,
      "2OP": true,
    });
    expect(result.investmentExpenses).toBe(100);
    expect(result.investmentLossUsed).toBe(1000);
    expect(result.investmentIncomeAtScale).toBe(0);
    expect(result.investmentLossCarriedForward).toBe(1200);
    // expenses above the income: loss carried forward
    expect(tax2026({ "2TR": 100, "2CA": 300, "2OP": true }).investmentLossCarriedForward).toBe(200);
  });

  test("without box 2OP, no expenses nor losses are used and the oldest loss expires", () => {
    const result = tax2026({ "2TR": 1000, "2CA": 50, "2AA": 500, "2AL": 300 });
    expect(result.flatTax).toBe(128);
    expect(result.investmentLossCarriedForward).toBe(300);
  });

  test("income from privileged regimes (2GO) is increased by 25 %", () => {
    expect(tax2026({ "2GO": 1000 }).flatTax).toBe(160);
  });

  test("capital gains (3VG): flat tax, or scale with box 2OP", () => {
    const result = tax2026({ "3VG": 10000 });
    expect(result.flatTax).toBe(1280);
    expect(result.referenceIncome).toBe(10000);
    expect(tax2026({ otherIncome: 20000, "3VG": 10000, "2OP": true }).grossIncome).toBe(30000);
  });
});
