import { expect, test } from "vitest";

import { blankAnswers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";

import { simulatorQuestions } from "./simulator-questions";

const answersWith = (changes: PartialAnswers) => ({ ...blankAnswers(), ...changes });
const idsFor = (changes: PartialAnswers) =>
  simulatorQuestions(answersWith(changes), {}).map(({ id }) => id);

test("asks everyone the same four questions", () => {
  expect(idsFor({})).toEqual(["familyStatus", "wages", "children", "pensions"]);
});

test("adds the questions that change the tax of this household", () => {
  expect(idsFor({ familyStatus: "M" })).toContain("partnerWages");
  expect(idsFor({ "0CF": "1" })).toContain("singleParent");
  expect(idsFor({ "1AS": "20000" })).toContain("untaxedIn2025");
});

test("an answer whose question has gone no longer counts", () => {
  const taxOf = (changes: PartialAnswers) => validateAnswers(answersWith(changes)).result?.netTax;
  expect(taxOf({ "1AJ": "42000", "1BJ": "30000", "0DB": "1950" })).toBe(taxOf({ "1AJ": "42000" }));
  expect(taxOf({ "1AJ": "42000", "0BT": true })).toBe(taxOf({ "1AJ": "42000" }));
  expect(taxOf({ "1AJ": "42000", notTaxable2025: true })).toBe(taxOf({ "1AJ": "42000" }));
});
