import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { test } from "vitest";

import { blankAnswers, parseAmount, type Answers } from "./answers";
import { validateAnswers } from "./validation";

// Invented households, answers of the official 2026 simulator (simplified form) collected on 26 and 27 December 2026
type Household = { fields: Record<string, string>; expected: Record<string, number> };
const households: Record<string, Household> = JSON.parse(
  readFileSync(new URL("./official-2026.json", import.meta.url), "utf8"),
);

const OFFICIAL_NAMES: Record<string, string> = {
  pre_situation_famille: "familyStatus",
  pre_situation_residence: "residence",
  APS: "6PS",
  APT: "6PT",
  APU: "6PU",
};

function answersFrom(fields: Household["fields"]): Answers {
  const answers: Answers = { ...blankAnswers(), taxYear: "2026" };
  for (const [name, value] of Object.entries(fields)) {
    const code = OFFICIAL_NAMES[name] ?? name;
    answers[code] = typeof answers[code] === "boolean" ? value === "1" : value;
  }
  return answers;
}

for (const [name, { fields, expected }] of Object.entries(households)) {
  test(`official 2026 simulator: ${name}`, () => {
    const answers = answersFrom(fields);
    const { result } = validateAnswers(answers);
    assert.ok(result);
    const ours: Record<string, unknown> = {
      ...result,
      // The official site counts the 12.8% prepayment (2CK) in the net tax, we count it in the payment
      netTax: result.netTax - parseAmount(answers["2CK"]),
      totalBalance: result.balance + result.leviesBalance,
    };
    const compared = Object.keys(expected).map((figure) => [figure, ours[figure]]);
    assert.deepEqual(Object.fromEntries(compared), expected);
  });
}
