import { describe, expect, test } from "vitest";

import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("credits", () => {
  test("home help: 50 % up to €12,000, refunded", () => {
    const result = tax2026({ "1AJ": 35000, "7DB": 20000 });
    expect(result.homeHelpCredit).toBe(6000);
    expect(result.netTax).toBe(2554 - 6000);
  });

  test("childcare: €3,500 per child under six", () => {
    const result = tax2026({ "0CF": 1, "7GA": 5000 });
    expect(result.childcareCredit).toBe(1750);
  });

  test("union dues: 66 %, limit of 1 % of the income, nothing with actual expenses", () => {
    expect(tax2026({ "1AJ": 30000, "7AC": 500 }).unionDuesCredit).toBe(198);
    expect(tax2026({ "1AJ": 30000, "1AK": 5000, "7AC": 500 }).unionDuesCredit).toBe(0);
  });

  test("home help: increases, first year, disability, aids deducted", () => {
    expect(tax2026({ "0CF": 2, "7DB": 20000, "7DR": 1000 }).homeHelpCredit).toBe(7500);
    expect(tax2026({ "0CF": 3, "7DB": 20000, "7DR": 1000, "7DQ": true }).homeHelpCredit).toBe(9000);
    expect(tax2026({ "7DB": 25000, "7DG": true }).homeHelpCredit).toBe(10000);
    expect(tax2026({ "0DA": 1950, "7DB": 20000 }).homeHelpCredit).toBe(6750);
  });

  test("childcare: €1,750 in shared custody, a single rounding", () => {
    expect(tax2026({ "0CH": 1, "7GE": 2000 }).childcareCredit).toBe(875);
    expect(tax2026({ "0CF": 2, "7GA": 1001, "7GB": 1001 }).childcareCredit).toBe(1001);
  });

  test("risk prevention work: 40 %, main home capped at €20,000", () => {
    expect(tax2026({ "7WL": 25000, "7WR": 1000 }).riskPreventionCredit).toBe(8400);
  });

  test("global cap on tax breaks: €10,000", () => {
    const result = tax2026({ "1AJ": 35000, "0CF": 1, "7DB": 25000, "7DG": true, "7GA": 3500 });
    expect(result.taxBreaksClawback).toBe(1750);
    expect(result.netTax).toBe(result.taxAfterReductions - 10000);
  });
});
