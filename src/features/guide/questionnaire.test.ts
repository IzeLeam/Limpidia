import assert from "node:assert/strict";

import { test } from "vitest";

import { FAMILY_STATUSES, blankAnswers } from "@/features/tax-form/answers";
import { CHECKBOXES, NUMERIC_BOXES } from "@/features/tax-form/boxes";
import { validateAnswers } from "@/features/tax-form/validation";

import {
  activeFields,
  clearInvalidAnswers,
  questionCodes,
  questionEffects,
  checklistItems,
  activeQuestions,
  isAnswered,
  answerInWords,
} from "./questionnaire";
import { QUESTIONS } from "./questions";

const ids = (answers = blankAnswers(), checkedItems: string[] = [], choices = {}) =>
  activeQuestions(answers, checkedItems, choices).map((q) => q.id);
function question(id: string) {
  const found = QUESTIONS.find((q) => q.id === id);
  assert.ok(found, id);
  return found;
}

test("every box the guide writes exists in the form, only once", () => {
  const codes = QUESTIONS.flatMap(questionCodes);
  for (const code of codes)
    assert.ok(
      code === "familyStatus" || CHECKBOXES.includes(code) || NUMERIC_BOXES.includes(code),
      code,
    );
  for (const o of question("familyStatus").options ?? [])
    assert.ok(String(o.answers.familyStatus) in FAMILY_STATUSES);
  const fields = QUESTIONS.flatMap((q) => (q.fields ?? []).map((c) => c.code));
  assert.equal(new Set(fields).size, fields.length);
});

test("questions follow the answers", () => {
  assert.deepEqual(ids(), ["familyStatus", "wages", "children", "checklist", "withheldTax"]);
  assert.deepEqual(ids({ ...blankAnswers(), familyStatus: "M" }), [
    "familyStatus",
    "wages",
    "partnerWages",
    "children",
    "checklist",
    "withheldTax",
  ]);
  const parent = { ...blankAnswers(), "0CF": "1" };
  assert.ok(ids(parent).includes("singleParent"));
  assert.ok(!ids(parent, [], { familyStatus: "unmarriedCouple" }).includes("singleParent"));
  assert.ok(!ids({ ...parent, familyStatus: "M" }).includes("singleParent"));
  assert.ok(ids(blankAnswers(), ["donations"]).includes("donations"));
  assert.ok(!ids(blankAnswers(), ["childcare"]).includes("childcare")); // ticked, but no child any more
  assert.ok(!checklistItems(blankAnswers()).some((q) => q.id === "schooling"));
  assert.ok(checklistItems({ ...parent, taxYear: "2026" }).some((q) => q.id === "schooling"));
  assert.ok(!checklistItems({ ...parent, taxYear: "2027" }).some((q) => q.id === "schooling")); // reduction abolished
  const pensioner = { ...blankAnswers(), "1AS": "20000" };
  assert.ok(ids({ ...pensioner, taxYear: "2027" }, ["pensions"]).includes("untaxedIn2025"));
  assert.ok(!ids({ ...pensioner, taxYear: "2026" }, ["pensions"]).includes("untaxedIn2025"));
});

test("tax withheld from a partner and instalments on rents are asked only of those who have them", () => {
  const codes = (answers = blankAnswers()) =>
    activeFields(answers, question("withheldTax")).map(({ code }) => code);
  assert.deepEqual(codes(), ["8HV"]);
  assert.deepEqual(codes({ ...blankAnswers(), familyStatus: "M", "4BE": "6000" }), [
    "8HV",
    "8IV",
    "8HW",
  ]);
});

test("the effects add up to the tax of the tax file", () => {
  const answers = {
    ...blankAnswers(),
    familyStatus: "M",
    "1AJ": "42000",
    "1BJ": "28000",
    "0CF": "2",
    "7UF": "300",
    "7DB": "1200",
    "8HV": "2000",
  };
  const questions = activeQuestions(answers, ["donations", "homeHelp"]);
  const effects = questionEffects(answers, questions);
  assert.equal(
    effects.reduce<number>((total, effect) => total + (effect ?? 0), 0),
    Math.round(validateAnswers(answers).result?.netTax ?? NaN),
  );
  const effectOf = (id: string) => effects[questions.findIndex((q) => q.id === id)] ?? NaN;
  assert.ok(effectOf("wages") > 0);
  assert.ok(effectOf("children") < 0);
  assert.equal(effectOf("homeHelp"), -600);
  assert.equal(effectOf("withheldTax"), 0);
});

test("an answer that became impossible is erased, but not the current one", () => {
  const answers = { ...blankAnswers(), "1AJ": "30000", "0CF": "1", "7GA": "900", "7GB": "900" };
  assert.equal(validateAnswers(answers).ok, false);
  const cleared = clearInvalidAnswers(answers, question("children"));
  assert.equal(validateAnswers(cleared).ok, true);
  assert.equal(cleared["7GA"], "");
  assert.equal(cleared["1AJ"], "30000");
  assert.equal(clearInvalidAnswers(answers, question("childcare"))["7GA"], "900");
});

test("the answer fits in a few words", () => {
  const answers = {
    ...blankAnswers(),
    familyStatus: "D",
    "0CF": "2",
    "0CH": "1",
    "6NS": "1000",
    "6PS": "4000",
  };
  assert.equal(answerInWords(answers, question("familyStatus")), "Divorcé(e) ou séparé(e)");
  assert.equal(
    answerInWords(blankAnswers(), question("familyStatus"), { familyStatus: "unmarriedCouple" }),
    "En couple, sans mariage ni pacs",
  );
  assert.equal(answerInWords(answers, question("children")), "3 enfants");
  assert.match(answerInWords(answers, question("retirementPlan")), /^1\s000\s€$/);
  assert.equal(isAnswered(answers, question("retirementPlan")), true);
  assert.equal(isAnswered(blankAnswers(), question("familyStatus")), false);
});
