import { describe, expect, test } from "vitest";

import { withDefaults } from "@/features/tax-engine/answers";
import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";

import { computeCdhr, computeCehr } from "./high-income-contributions";
import { describeHousehold } from "./household";

const parameters = TAX_PARAMETERS[2026];
const single = describeHousehold(withDefaults({}), parameters.incomeYear);
const couple = describeHousehold(withDefaults({ familyStatus: "M" }), parameters.incomeYear);

describe("CEHR", () => {
  const cehr = (income: number, household = single, exemptIncomeForRate = 0) =>
    computeCehr({ income, exemptIncomeForRate, household, parameters });

  test("3 % from €250,000 to €500,000, then 4 %", () => {
    expect(cehr(250000)).toBe(0);
    expect(cehr(600000)).toBe(7500 + 4000);
  });

  test("thresholds are doubled for a couple", () => {
    expect(cehr(600000, couple)).toBe(3000);
  });

  test("with exempt income, only the part taxed in France is due", () => {
    expect(cehr(600000, single, 60000)).toBe(10350); // 11,500 × 540,000 / 600,000
  });
});

describe("CDHR", () => {
  const cdhr = (income: number, comparedTax: number, household = single) =>
    computeCdhr({ income, comparedTax, household, parameters });

  test("tops the tax up to 20 % of the income", () => {
    expect(cdhr(400000, 50000)).toBe(30000);
    expect(cdhr(400000, 90000)).toBe(0);
  });

  test("starts gradually above €250,000", () => {
    expect(cdhr(250000, 0)).toBe(0);
    expect(cdhr(260000, 0)).toBe(8250); // 10,000 × 82.5 %, under 20 % of the income
  });

  test("a couple gets €12,500 added to its tax", () => {
    expect(cdhr(700000, 100000, couple)).toBe(140000 - 112500);
  });
});
