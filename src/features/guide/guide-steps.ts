import { type Answers } from "@/features/tax-form/answers";

import { isAnswered } from "./questionnaire";
import { type Question } from "./questions/question";

export const SUMMARY_STEP = "summary";
export const CHECKLIST_STEP = "checklist";

/** The saved step while it is still asked, otherwise the first question. */
export const resumeStep = (questions: Question[], savedStepId?: string) =>
  (questions.find((question) => question.id === savedStepId) ?? questions[0]).id;

/** The summary comes after the last question. A step no longer asked counts as the first. */
export const indexOfStep = (questions: Question[], stepId: string) =>
  stepId === SUMMARY_STEP
    ? questions.length
    : Math.max(
        0,
        questions.findIndex((question) => question.id === stepId),
      );

/** False for a question that is not in the list yet: the last answer has just added it. */
export const isEarlierStep = (questions: Question[], stepId: string, currentIndex: number) =>
  questions.slice(0, currentIndex).some((question) => question.id === stepId);

export const stepAfter = (questions: Question[], stepId: string) =>
  questions[questions.findIndex((question) => question.id === stepId) + 1]?.id ?? SUMMARY_STEP;

/**
 * The step to remember on this device. A question that comes from the checklist (donations, union...) is saved as the
 * checklist itself: progress is stored in clear text, and the answers are encrypted.
 */
export function stepToSave(questions: Question[], question: Question | undefined) {
  if (!question) return questions[0].id;
  return question.item ? CHECKLIST_STEP : question.id;
}

/** The questions written on the statement: those with an answer, and the choices already gone past. */
export const answeredQuestions = (questions: Question[], answers: Answers, currentIndex: number) =>
  questions.filter(
    (question, index) =>
      question.id !== CHECKLIST_STEP &&
      (isAnswered(answers, question) || (question.options && index < currentIndex)),
  );
