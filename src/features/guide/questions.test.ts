import assert from "node:assert/strict";

import { test } from "vitest";

import {
  CHECKBOXES,
  NUMERIC_BOXES,
  FAMILY_STATUSES,
  validateAnswers,
  blankAnswers,
} from "@/features/tax-form/model";

import {
  QUESTIONS,
  clearInvalidAnswers,
  questionCodes,
  questionEffects,
  checklistItems,
  activeQuestions,
  isAnswered,
  answerText,
} from "./questions";

const ids = (s = blankAnswers(), checkedItems: string[] = [], choices = {}) =>
  activeQuestions(s, checkedItems, choices).map((q) => q.id);
const question = (id: string) => QUESTIONS.find((q) => q.id === id)!;

test("chaque case écrite par le guide existe dans le formulaire, une seule fois", () => {
  const codes = QUESTIONS.flatMap(questionCodes);
  for (const c of codes)
    assert.ok(c === "familyStatus" || CHECKBOXES.includes(c) || NUMERIC_BOXES.includes(c), c);
  for (const o of question("familyStatus").options!)
    assert.ok(String(o.answers.familyStatus) in FAMILY_STATUSES);
  const fields = QUESTIONS.flatMap((q) => (q.fields ?? []).map((c) => c.code));
  assert.equal(new Set(fields).size, fields.length);
});

test("les questions suivent les réponses", () => {
  assert.deepEqual(ids(), ["familyStatus", "salaire", "enfants", "liste", "preleve"]);
  assert.deepEqual(ids({ ...blankAnswers(), familyStatus: "M" }), [
    "familyStatus",
    "salaire",
    "salaire2",
    "enfants",
    "liste",
    "preleve",
  ]);
  const parent = { ...blankAnswers(), "0CF": "1" };
  assert.ok(ids(parent).includes("isole"));
  assert.ok(!ids(parent, [], { familyStatus: "union" }).includes("isole"));
  assert.ok(!ids({ ...parent, familyStatus: "M" }).includes("isole"));
  assert.ok(ids(blankAnswers(), ["dons"]).includes("dons"));
  assert.ok(!ids(blankAnswers(), ["garde"]).includes("garde")); // cochée, mais plus d'enfant
  assert.ok(!checklistItems(blankAnswers()).some((q) => q.id === "etudes"));
  assert.ok(checklistItems({ ...parent, taxYear: "2026" }).some((q) => q.id === "etudes"));
  assert.ok(!checklistItems({ ...parent, taxYear: "2027" }).some((q) => q.id === "etudes")); // réduction supprimée
  const retraite = { ...blankAnswers(), "1AS": "20000" };
  assert.ok(ids({ ...retraite, taxYear: "2027" }, ["retraite"]).includes("retraite2025"));
  assert.ok(!ids({ ...retraite, taxYear: "2026" }, ["retraite"]).includes("retraite2025"));
});

test("le prélèvement du conjoint et les acomptes sur loyers ne sont demandés qu'à ceux qui en ont", () => {
  const checkboxes = (s = blankAnswers()) =>
    question("preleve")
      .fields!.filter((c) => !c.when || c.when(s))
      .map((c) => c.code);
  assert.deepEqual(checkboxes(), ["8HV"]);
  assert.deepEqual(checkboxes({ ...blankAnswers(), familyStatus: "M", "4BE": "6000" }), [
    "8HV",
    "8IV",
    "8HW",
  ]);
});

test("les effets s'additionnent jusqu'à l'impôt du dossier", () => {
  const s = {
    ...blankAnswers(),
    familyStatus: "M",
    "1AJ": "42000",
    "1BJ": "28000",
    "0CF": "2",
    "7UF": "300",
    "7DB": "1200",
    "8HV": "2000",
  };
  const qs = activeQuestions(s, ["dons", "domicile"]);
  const e = questionEffects(s, qs);
  assert.equal(
    e.reduce<number>((t, x) => t + (x ?? 0), 0),
    Math.round(validateAnswers(s).result!.netTax),
  );
  const de = (id: string) => e[qs.findIndex((q) => q.id === id)]!;
  assert.ok(de("salaire") > 0);
  assert.ok(de("enfants") < 0);
  assert.equal(de("domicile"), -600);
  assert.equal(de("preleve"), 0);
});

test("une réponse devenue impossible est vidée, pas celle en cours", () => {
  const s = { ...blankAnswers(), "1AJ": "30000", "0CF": "1", "7GA": "900", "7GB": "900" };
  assert.equal(validateAnswers(s).ok, false);
  const n = clearInvalidAnswers(s, question("enfants"));
  assert.equal(validateAnswers(n).ok, true);
  assert.equal(n["7GA"], "");
  assert.equal(n["1AJ"], "30000");
  assert.equal(clearInvalidAnswers(s, question("garde"))["7GA"], "900");
});

test("la réponse tient en quelques mots", () => {
  const s = {
    ...blankAnswers(),
    familyStatus: "D",
    "0CF": "2",
    "0CH": "1",
    "6NS": "1000",
    "6PS": "4000",
  };
  assert.equal(answerText(s, question("familyStatus")), "Divorcé(e) ou séparé(e)");
  assert.equal(
    answerText(blankAnswers(), question("familyStatus"), { familyStatus: "union" }),
    "En couple, sans mariage ni pacs",
  );
  assert.equal(answerText(s, question("enfants")), "3 enfants");
  assert.match(answerText(s, question("retirementPlan")), /^1\s000\s€$/);
  assert.equal(isAnswered(s, question("retirementPlan")), true);
  assert.equal(isAnswered(blankAnswers(), question("familyStatus")), false);
});
