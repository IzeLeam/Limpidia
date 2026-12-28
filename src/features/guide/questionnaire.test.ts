import { assert, test, expect } from "vitest";

import { FAMILY_STATUSES, blankAnswers } from "@/features/tax-form/answers";
import { CHECKBOXES, INTEGER_BOXES, NUMERIC_BOXES } from "@/features/tax-form/boxes";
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
  assert(found, id);
  return found;
}

test("every box the guide writes exists in the form, only once", () => {
  const codes = QUESTIONS.flatMap(questionCodes);
  for (const code of codes)
    expect(
      code === "familyStatus" || CHECKBOXES.includes(code) || NUMERIC_BOXES.includes(code),
      code,
    ).toBeTruthy();
  for (const o of question("familyStatus").options ?? [])
    expect(String(o.answers.familyStatus) in FAMILY_STATUSES).toBeTruthy();
  const fields = QUESTIONS.flatMap((q) => (q.fields ?? []).map((c) => c.code));
  expect(new Set(fields).size).toBe(fields.length);
});

test("a question has its own id, and a unit when it counts things", () => {
  expect(new Set(QUESTIONS.map(({ id }) => id)).size).toBe(QUESTIONS.length);
  for (const { id, fields, unit } of QUESTIONS)
    if (fields?.some(({ code }) => INTEGER_BOXES.includes(code))) assert(unit, id);
});

test("questions follow the answers", () => {
  expect(ids()).toStrictEqual(["familyStatus", "wages", "children", "checklist", "withheldTax"]);
  expect(ids({ ...blankAnswers(), familyStatus: "M" })).toStrictEqual([
    "familyStatus",
    "wages",
    "partnerWages",
    "children",
    "checklist",
    "withheldTax",
  ]);
  const parent = { ...blankAnswers(), "0CF": "1" };
  expect(ids(parent)).toContain("singleParent");
  expect(ids(parent, [], { familyStatus: "unmarriedCouple" })).not.toContain("singleParent");
  expect(ids({ ...parent, familyStatus: "M" })).not.toContain("singleParent");
  expect(ids(blankAnswers(), ["donations"])).toContain("donations");
  expect(ids(blankAnswers(), ["childcare"])).not.toContain("childcare"); // ticked, but no child any more
  expect(checklistItems(blankAnswers()).some((q) => q.id === "schooling")).toBeFalsy();
  expect(
    checklistItems({ ...parent, taxYear: "2026" }).some((q) => q.id === "schooling"),
  ).toBeTruthy();
  expect(
    checklistItems({ ...parent, taxYear: "2027" }).some((q) => q.id === "schooling"),
  ).toBeFalsy(); // reduction abolished
  const pensioner = { ...blankAnswers(), "1AS": "20000" };
  expect(ids({ ...pensioner, taxYear: "2027" }, ["pensions"])).toContain("untaxedIn2025");
  expect(ids({ ...pensioner, taxYear: "2026" }, ["pensions"])).not.toContain("untaxedIn2025");
});

test("tax withheld from a partner and instalments on rents are asked only of those who have them", () => {
  const codes = (answers = blankAnswers()) =>
    activeFields(answers, question("withheldTax")).map(({ code }) => code);
  expect(codes()).toStrictEqual(["8HV"]);
  expect(codes({ ...blankAnswers(), familyStatus: "M", "4BE": "6000" })).toStrictEqual([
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
  expect(effects.reduce<number>((total, effect) => total + (effect ?? 0), 0)).toBe(
    Math.round(validateAnswers(answers).result?.netTax ?? NaN),
  );
  const effectOf = (id: string) => effects[questions.findIndex((q) => q.id === id)] ?? NaN;
  expect(effectOf("wages")).toBeGreaterThan(0);
  expect(effectOf("children")).toBeLessThan(0);
  expect(effectOf("homeHelp")).toBe(-600);
  expect(effectOf("withheldTax")).toBe(0);
});

test("an answer that became impossible is erased, but not the current one", () => {
  const answers = { ...blankAnswers(), "1AJ": "30000", "0CF": "1", "7GA": "900", "7GB": "900" };
  expect(validateAnswers(answers).ok).toBe(false);
  const cleared = clearInvalidAnswers(answers, question("children"));
  expect(validateAnswers(cleared).ok).toBe(true);
  expect(cleared["7GA"]).toBe("");
  expect(cleared["1AJ"]).toBe("30000");
  expect(clearInvalidAnswers(answers, question("childcare"))["7GA"]).toBe("900");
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
  expect(answerInWords(answers, question("familyStatus"))).toBe("Divorcé(e) ou séparé(e)");
  expect(
    answerInWords(blankAnswers(), question("familyStatus"), { familyStatus: "unmarriedCouple" }),
  ).toBe("En couple, sans mariage ni pacs");
  expect(answerInWords(answers, question("children"))).toBe("3 enfants");
  expect(answerInWords(answers, question("retirementPlan"))).toMatch(/^1\s000\s€$/);
  expect(isAnswered(answers, question("retirementPlan"))).toBe(true);
  expect(isAnswered(blankAnswers(), question("familyStatus"))).toBe(false);
});
