import assert from "node:assert/strict";

import { test } from "vitest";

import { blankAnswers, type Answers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";

import { balanceLabel, hasPrepaidTax, netTaxLabel } from "./tax-labels";

function resultFor(answers: Answers) {
  const { result } = validateAnswers({ ...blankAnswers(), ...answers });
  assert.ok(result);
  return result;
}

test("names the net tax, owed or refunded", () => {
  assert.match(netTaxLabel(resultFor({ "1AJ": "38000" })), /^Impôt \d{4} estimé$/);
  assert.equal(netTaxLabel(resultFor({ "7DB": "1000" })), "Crédits d'impôt restitués");
});

test("names the balance once tax was withheld, to pay or to get back", () => {
  assert.equal(hasPrepaidTax(resultFor({ "1AJ": "38000" })), false);
  const underpaid = resultFor({ "1AJ": "38000", "8HV": "100" });
  assert.equal(hasPrepaidTax(underpaid), true);
  assert.match(balanceLabel(underpaid), /^Reste à payer/);
  assert.match(balanceLabel(resultFor({ "8HV": "100" })), /^Remboursement attendu\u00a0: 100/);
});
