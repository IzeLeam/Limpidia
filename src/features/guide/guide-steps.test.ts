import assert from "node:assert/strict";

import { test } from "vitest";

import { blankAnswers } from "@/features/tax-form/answers";

import {
  CHECKLIST_STEP,
  SUMMARY_STEP,
  answeredQuestions,
  indexOfStep,
  isEarlierStep,
  resumeStep,
  stepAfter,
  stepToSave,
} from "./guide-steps";
import { activeQuestions } from "./questionnaire";
import { QUESTIONS } from "./questions";

const checklistItem = QUESTIONS.find((question) => question.item && !question.when);
const questions = activeQuestions(blankAnswers(), checklistItem ? [checklistItem.id] : []);
const [first, second] = questions;
const last = questions[questions.length - 1];

test("the checklist is one of the questions", () => {
  assert.ok(questions.some((question) => question.id === CHECKLIST_STEP));
});

test("resumes at the saved step, or at the first question when it is no longer asked", () => {
  assert.equal(resumeStep(questions, second.id), second.id);
  assert.equal(resumeStep(questions, "gone"), first.id);
  assert.equal(resumeStep(questions), first.id);
});

test("the summary follows the last question", () => {
  assert.equal(stepAfter(questions, first.id), second.id);
  assert.equal(stepAfter(questions, last.id), SUMMARY_STEP);
  assert.equal(indexOfStep(questions, SUMMARY_STEP), questions.length);
  assert.equal(indexOfStep(questions, second.id), 1);
  assert.equal(indexOfStep(questions, "gone"), 0);
});

test("going back means going to a question already listed before the current one", () => {
  assert.equal(isEarlierStep(questions, first.id, 1), true);
  assert.equal(isEarlierStep(questions, second.id, 1), false);
  assert.equal(isEarlierStep(questions, last.id, 1), false);
  assert.equal(isEarlierStep(questions, "just added", 1), false);
  assert.equal(isEarlierStep(questions, SUMMARY_STEP, 1), false);
});

test("the saved step never tells which checklist item was ticked", () => {
  assert.ok(checklistItem);
  assert.equal(stepToSave(questions, checklistItem), CHECKLIST_STEP);
  assert.equal(stepToSave(questions, second), second.id);
  assert.equal(stepToSave(questions, undefined), first.id);
});

test("the statement lists the answers, and the choices already gone past", () => {
  const ids = (answers = blankAnswers(), currentIndex = 0) =>
    answeredQuestions(questions, answers, currentIndex).map((question) => question.id);
  assert.deepEqual(ids(), []);
  assert.deepEqual(ids(blankAnswers(), questions.length), [first.id]);
  const salary = questions.find(({ fields }) => fields?.some(({ code }) => code === "1AJ"));
  assert.deepEqual(ids({ ...blankAnswers(), "1AJ": "30000" }), [salary?.id]);
});
