import { test, expect } from "vitest";

import { TAX_YEARS, getTaxParameters } from "@/features/tax-engine/tax-years";

import {
  CHECKBOXES,
  INVESTMENT_LOSS_BOXES,
  PENSION_END_BOXES,
  CHILDCARE_BOXES,
  SHARED_CHILDCARE_BOXES,
  OLD_LEASE_BOXES,
  NEW_LEASE_BOXES,
  NUMERIC_BOXES,
  LIFE_INSURANCE_LOSS_BOXES,
  LOAN_LOSS_BOXES,
  ANNUITY_BOXES,
  ANNUITY_CREDIT_BOXES,
  DONATION_CARRY_BOXES,
  UNION_DUES_BOXES,
} from "./boxes";
import { explanations } from "./explanations";
import {
  PAYMENT_ROWS,
  PENSION_ROWS,
  RETIREMENT_ROWS,
  WAGE_ROWS,
  DEPENDANT_BIRTH_YEARS,
  rowCodes,
} from "./grid-rows";

// A row of a grid, or a pair of boxes, is explained once, under its first box
const ROWS = [
  ...[...WAGE_ROWS, ...PENSION_ROWS].map(([row]) => rowCodes(row)),
  ...RETIREMENT_ROWS.map(([, codes]) => codes),
  ANNUITY_BOXES,
  ANNUITY_CREDIT_BOXES,
  INVESTMENT_LOSS_BOXES,
  DONATION_CARRY_BOXES,
  UNION_DUES_BOXES,
  CHILDCARE_BOXES,
  SHARED_CHILDCARE_BOXES,
  OLD_LEASE_BOXES,
  NEW_LEASE_BOXES,
  ["6GI", "6GJ"],
  ["6EL", "6EM"],
  ["7CD", "7CE"],
  ["7EA", "7EB"],
  ["7EC", "7ED"],
  ["7EF", "7EG"],
  ...PAYMENT_ROWS.map(([, codes]) => codes),
  PENSION_END_BOXES,
  LOAN_LOSS_BOXES,
  LIFE_INSURANCE_LOSS_BOXES,
];

for (const taxYear of TAX_YEARS) {
  test(`${taxYear}: every box has its explanation, a question then a short answer`, () => {
    const byCode = explanations(getTaxParameters(taxYear));
    const otherBoxesOfRows = new Set(ROWS.flatMap((codes) => codes.slice(1)));
    for (const code of [
      ...NUMERIC_BOXES,
      ...CHECKBOXES,
      "0DA",
      ...DEPENDANT_BIRTH_YEARS.map(([, , codes]) => codes[0]),
      "familyStatus",
      "residence",
    ]) {
      expect(
        byCode[code] || otherBoxesOfRows.has(code),
        `box ${code} has no explanation`,
      ).toBeTruthy();
    }
    for (const [code, [question, answer]] of Object.entries(byCode)) {
      expect(question, code).toMatch(/\?$/);
      expect(
        question.length,
        `${code}: question of ${question.length} characters`,
      ).toBeLessThanOrEqual(90);
      expect(answer.length, `${code}: answer of ${answer.length} characters`).toBeLessThanOrEqual(
        215,
      );
      expect(answer, code).not.toMatch(/NaN|undefined|\b0\s€/);
    }
  });
}
