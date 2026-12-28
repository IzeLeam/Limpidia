import { assert, test, expect } from "vitest";

import { blankAnswers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";

import { balanceLabel, hasPrepaidTax, netTaxLabel } from "./tax-labels";

function resultFor(answers: PartialAnswers) {
  const { result } = validateAnswers({ ...blankAnswers(), ...answers });
  assert(result);
  return result;
}

test("names the net tax, owed or refunded", () => {
  expect(netTaxLabel(resultFor({ "1AJ": "38000" }))).toMatch(/^Impôt \d{4} estimé$/);
  expect(netTaxLabel(resultFor({ "7DB": "1000" }))).toBe("Crédits d'impôt restitués");
});

test("names the balance once tax was withheld, to pay or to get back", () => {
  expect(hasPrepaidTax(resultFor({ "1AJ": "38000" }))).toBe(false);
  const underpaid = resultFor({ "1AJ": "38000", "8HV": "100" });
  expect(hasPrepaidTax(underpaid)).toBe(true);
  expect(balanceLabel(underpaid)).toMatch(/^Reste à payer/);
  expect(balanceLabel(resultFor({ "8HV": "100" }))).toMatch(/^Remboursement attendu\u00a0: 100/);
});
