import assert from "node:assert/strict";

import { test } from "vitest";

import { explanations } from "./explanations";
import {
  TAX_YEARS,
  CHECKBOXES,
  INVESTMENT_LOSS_BOXES,
  PENSION_END_BOXES,
  CHILDCARE_BOXES,
  SHARED_CHILDCARE_BOXES,
  PAYMENT_ROWS,
  PENSION_ROWS,
  RETIREMENT_ROWS,
  WAGE_ROWS,
  OLD_LEASE_BOXES,
  NEW_LEASE_BOXES,
  DEPENDANT_BIRTH_YEARS,
  NUMERIC_BOXES,
  LIFE_INSURANCE_LOSS_BOXES,
  LOAN_LOSS_BOXES,
  ANNUITY_BOXES,
  ANNUITY_CREDIT_BOXES,
  DONATION_CARRY_BOXES,
  UNION_DUES_BOXES,
  rowCodes,
  getTaxParameters,
} from "./model";

// Une ligne de grille (ou une paire) est expliquée une fois, sous sa première case
const ROWS = [
  ...[...WAGE_ROWS, ...PENSION_ROWS].map(([vaultKey]) => rowCodes(vaultKey)),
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
  test(`${taxYear} : chaque case a son explication, une question puis une réponse courte`, () => {
    const e = explanations(getTaxParameters(taxYear));
    const suivantes = new Set(ROWS.flatMap((l) => l.slice(1)));
    for (const code of [
      ...NUMERIC_BOXES,
      ...CHECKBOXES,
      "0DA",
      ...DEPENDANT_BIRTH_YEARS.map(([, , codes]) => codes[0]),
      "familyStatus",
      "residence",
    ]) {
      assert.ok(e[code] || suivantes.has(code), `case ${code} sans explication`);
    }
    for (const [code, [familyStatus, answerText]] of Object.entries(e)) {
      assert.match(familyStatus, /\?$/, code);
      assert.ok(familyStatus.length <= 90, `${code} : question de ${familyStatus.length} signes`);
      assert.ok(answerText.length <= 215, `${code} : réponse de ${answerText.length} signes`);
      assert.doesNotMatch(answerText, /NaN|undefined|\b0\s€/, code);
    }
  });
}
