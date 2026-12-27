import { describe, expect, test } from "vitest";

import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { tax2026 } from "@/features/tax-engine/test-helpers";

describe("retirement savings", () => {
  test("within the cap filled in, and added to the reference income", () => {
    const result = tax2026({ "1AJ": 50000, "6NS": 5000, "6PS": 4000 });
    expect(result.retirementSavings).toBe(4000);
    expect(result.taxableIncome).toBe(41000);
    expect(result.referenceIncome).toBe(45000);
    expect(tax2026({ "1AJ": 50000, "6NS": 5000 }).retirementSavings).toBe(0);
    expect(tax2026({ "1AJ": 50000, "6RU": 500, "6PU": 300 }).retirementSavings).toBe(300);
    expect(tax2026({ "1AJ": 50000, "6NT": 1000, "6PT": 3000 }).retirementSavings).toBe(0);
  });

  test("a couple can pool its caps (6QR)", () => {
    const couple: Partial<HouseholdAnswers> = {
      familyStatus: "M",
      "1AJ": 50000,
      "1BJ": 20000,
      "6NS": 5000,
      "6PS": 4000,
      "6NT": 1000,
      "6PT": 3000,
    };
    expect(tax2026({ ...couple, "6QR": true }).retirementSavings).toBe(6000);
    expect(tax2026({ ...couple, "6QR": true }).taxableIncome).toBe(57000);
    expect(tax2026(couple).retirementSavings).toBe(5000);
  });
});
