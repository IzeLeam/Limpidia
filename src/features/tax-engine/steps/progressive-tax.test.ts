import { describe, expect, test } from "vitest";

import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";
import { tax2026 } from "@/features/tax-engine/test-helpers";

import { computeProgressiveTax, taxPerShare } from "./progressive-tax";

const parameters = TAX_PARAMETERS[2026];

describe("progressive tax", () => {
  test("each bracket taxes the part of the income that falls in it", () => {
    expect(taxPerShare(11600, parameters.brackets)).toBe(0);
    // 17,979 × 11 % + 421 × 30 %
    expect(taxPerShare(30000, parameters.brackets)).toBeCloseTo(1977.69 + 126.3, 6);
  });

  test("the extra shares cannot save more than the cap and its complement", () => {
    const tax = computeProgressiveTax({
      taxableIncome: 60000,
      exemptIncome: 0,
      exceptionalIncome: 0,
      shares: { shares: 1.5, baseShares: 1, cap: 1000, complement: 500 },
      parameters,
    });
    // 1 share: 17,979 × 11 % + 30,421 × 30 % = 11,104
    expect(tax.grossTax).toBe(11104 - 1500);
    expect(tax.capEffect).toBe(tax.grossTax - tax.scaleTax);
    expect(tax.isCapped).toBe(true);
  });

  test("exceptional income (0XX) is taxed by quarters", () => {
    // tax on 31,500: 2,554; on 31,500 + 5,000: 4,054; difference × 4
    const result = tax2026({ "1AJ": 35000, "0XX": 20000 });
    expect(result.exceptionalIncomeTax).toBe(6000);
    expect(result.grossTax).toBe(8554);
    expect(result.referenceIncome).toBe(36500); // only a quarter of it
  });

  test("effective rate: exempt income (8TI, 4EB) only raises the rate", () => {
    // tax on 41,500: 5,554, brought down to 31,500 / 41,500
    const result = tax2026({ "1AJ": 35000, "8TI": 10000 });
    expect(result.grossTax).toBe(4216);
    expect(result.referenceIncome).toBe(41500);
    const other = tax2026({ "1AJ": 35000, "4BE": 10000, "4EB": 10000 });
    expect(other.exemptIncomeForRate).toBe(7000);
    expect(other.grossTax).toBe(5715); // 6,754 × 38,500 / 45,500
  });
});
