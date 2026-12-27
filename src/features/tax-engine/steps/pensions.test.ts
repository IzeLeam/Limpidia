import { describe, expect, test } from "vitest";

import { tax2026, tax2027 } from "@/features/tax-engine/test-helpers";

describe("pensions", () => {
  test("10 % allowance with a minimum per pensioner and a cap per household", () => {
    expect(tax2026({ "1AS": 20000 }).taxableIncome).toBe(18000);
    expect(tax2026({ "1AS": 3000 }).pensionAllowance).toBe(454);
    expect(tax2026({ "1AS": 300 }).taxableIncome).toBe(0);
    expect(tax2026({ "1AS": 50000 }).pensionAllowance).toBe(4439);
    const result = tax2026({ familyStatus: "M", "1AS": 50000, "1BS": 30000 });
    expect(result.pensionAllowance).toBe(4439);
    expect(result.members[0].pensionAllowance).toBe(2774);
    expect(result.members[1].pensionAllowance).toBe(1665);
    expect(result.taxableIncome).toBe(80000 - 4439);
    // a pensioner at the minimum keeps it, the other one gets the rest
    const other = tax2026({ familyStatus: "M", "1AS": 50000, "1BS": 2000 });
    expect(other.members[0].pensionAllowance).toBe(3985);
    expect(other.members[1].pensionAllowance).toBe(454);
  });

  test("allowance on alimony and disability pensions, not on retirement plans paid as a lump sum", () => {
    expect(tax2026({ "1AO": 6000 }).taxableIncome).toBe(5400);
    expect(tax2026({ "1AZ": 6000, "1AO": 4000 }).taxableIncome).toBe(9000);
    expect(tax2026({ "1AI": 10000 }).taxableIncome).toBe(10000);
  });

  test("the second declarant is ignored for a single person", () => {
    expect(tax2026({ "1BS": 10000, "1BJ": 10000 }).taxableIncome).toBe(0);
  });

  test("actual expenses above the wages are set off against the pensions", () => {
    expect(tax2026({ "1AJ": 2000, "1AK": 5000, "1AS": 20000 }).taxableIncome).toBe(15000);
  });

  test("annuities: the taxable part depends on the age", () => {
    expect(tax2026({ "1AW": 1000 }).annuities).toBe(700);
    expect(tax2026({ "1BW": 1001 }).annuities).toBe(501);
    expect(tax2026({ "1CW": 1000, "1DW": 1000 }).annuities).toBe(700);
    expect(tax2026({ "1DW": 10000 }).taxableIncome).toBe(3000);
  });

  test("lump sum pensions: 7.5 % after a 10 % allowance, included in the reference income", () => {
    const result = tax2026({ "1AT": 10000 });
    expect(result.lumpSumPensionTax).toBe(675);
    expect(result.netTax).toBe(675);
    expect(result.taxableIncome).toBe(0);
    expect(result.referenceIncome).toBe(9000);
    expect(tax2026({ familyStatus: "M", "1AT": 10000, "1BT": 10000 }).lumpSumPensionTax).toBe(1350);
    expect(tax2026({ "1CT": 5000, "1DT": 5000 }).lumpSumPensionTax).toBe(675);
    // under the €61 threshold: not collected
    expect(tax2026({ "1AT": 800 }).netTax).toBe(0);
  });

  test("2027: indexed amounts and €1,000 cap on retirement pensions (LF 2027 art. 7)", () => {
    expect(tax2027({ "1AS": 3000 }).pensionAllowance).toBe(464);
    expect(tax2027({ "1AS": 40000 }).pensionAllowance).toBe(1000);
    expect(tax2026({ "1AS": 40000 }).pensionAllowance).toBe(4000);
    expect(tax2027({ "1AS": 40000, "1AO": 20000 }).pensionAllowance).toBe(3000);
    expect(tax2027({ "1AS": 40000, "1AO": 40000 }).pensionAllowance).toBe(4537);
    expect(tax2027({ "1AO": 40000 }).pensionAllowance).toBe(4000);
    // One cap of €1,000 for the couple
    expect(tax2027({ familyStatus: "M", "1AS": 20000, "1BS": 15000 }).pensionAllowance).toBe(1000);
  });

  test("2027: no €1,000 cap for pensioners not taxable in 2025 (LF 2027 art. 7, II)", () => {
    expect(tax2027({ "1AS": 40000, notTaxable2025: true }).pensionAllowance).toBe(4000);
    expect(tax2027({ "1AS": 60000, notTaxable2025: true }).pensionAllowance).toBe(4537);
  });

  test("2027: minimums above the €1,000 cap never give a negative part", () => {
    const result = tax2027({
      familyStatus: "M",
      "0DJ": 1,
      "1AS": 40000,
      "1BS": 3000,
      "1CS": 3000,
      "1DS": 3000,
    });
    expect(result.pensionAllowance).toBe(1000);
    expect(result.members.every((m) => m.pensionAllowance >= 0)).toBe(true);
  });
});
