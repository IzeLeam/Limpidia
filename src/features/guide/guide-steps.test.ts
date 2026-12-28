import { assert, test, expect } from "vitest";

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
  expect(questions.some((question) => question.id === CHECKLIST_STEP)).toBeTruthy();
});

test("resumes at the saved step, or at the first question when it is no longer asked", () => {
  expect(resumeStep(questions, second.id)).toBe(second.id);
  expect(resumeStep(questions, "gone")).toBe(first.id);
  expect(resumeStep(questions)).toBe(first.id);
});

test("the summary follows the last question", () => {
  expect(stepAfter(questions, first.id)).toBe(second.id);
  expect(stepAfter(questions, last.id)).toBe(SUMMARY_STEP);
  expect(indexOfStep(questions, SUMMARY_STEP)).toBe(questions.length);
  expect(indexOfStep(questions, second.id)).toBe(1);
  expect(indexOfStep(questions, "gone")).toBe(0);
});

test("going back means going to a question already listed before the current one", () => {
  expect(isEarlierStep(questions, first.id, 1)).toBe(true);
  expect(isEarlierStep(questions, second.id, 1)).toBe(false);
  expect(isEarlierStep(questions, last.id, 1)).toBe(false);
  expect(isEarlierStep(questions, "just added", 1)).toBe(false);
  expect(isEarlierStep(questions, SUMMARY_STEP, 1)).toBe(false);
});

test("the saved step never tells which checklist item was ticked", () => {
  assert(checklistItem);
  expect(stepToSave(questions, checklistItem)).toBe(CHECKLIST_STEP);
  expect(stepToSave(questions, second)).toBe(second.id);
  expect(stepToSave(questions, undefined)).toBe(first.id);
});

test("the statement lists the answers, and the choices already gone past", () => {
  const ids = (answers = blankAnswers(), currentIndex = 0) =>
    answeredQuestions(questions, answers, currentIndex).map((question) => question.id);
  expect(ids()).toStrictEqual([]);
  expect(ids(blankAnswers(), questions.length)).toStrictEqual([first.id]);
  const salary = questions.find(({ fields }) => fields?.some(({ code }) => code === "1AJ"));
  expect(ids({ ...blankAnswers(), "1AJ": "30000" })).toStrictEqual([salary?.id]);
});
