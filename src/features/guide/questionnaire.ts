import {
  amountOf,
  blankAnswers,
  type Answers,
  type AnswerValue,
  type PartialAnswers,
  parseAmount,
} from "@/features/tax-form/answers";
import { INTEGER_BOXES, isOneOf } from "@/features/tax-form/boxes";
import { validateAnswers } from "@/features/tax-form/validation";
import { entriesOf } from "@/lib/entries-of";
import { formatEuros } from "@/lib/format";

import { QUESTIONS } from "./questions";
import { type Choices, type Field, type Question } from "./questions/question";

const BLANK_ANSWERS = blankAnswers();

/** Every answer a question can write in the form. */
export const questionCodes = ({ options = [], fields = [] }: Question): (keyof Answers)[] => [
  ...new Set([
    ...options.flatMap(({ answers }) => entriesOf(answers).map(([code]) => code)),
    ...fields.map(({ code }) => code),
  ]),
];
const GUIDE_CODES = QUESTIONS.flatMap(questionCodes);

export const pickAnswers = (answers: PartialAnswers, codes: (keyof Answers)[]): PartialAnswers =>
  Object.fromEntries(codes.filter((code) => code in answers).map((code) => [code, answers[code]]));

/** Puts the answers of one question back to blank. */
export const eraseAnswers = (answers: Answers, question: Question): Answers => ({
  ...answers,
  ...pickAnswers(BLANK_ANSWERS, questionCodes(question)),
});

function isFilled(code: keyof Answers, value: AnswerValue) {
  if (typeof BLANK_ANSWERS[code] === "boolean") return value === true;
  if (code === "familyStatus") return value !== BLANK_ANSWERS[code];
  return parseAmount(value) > 0;
}

export const isAnswered = (answers: Answers, question: Question) =>
  questionCodes(question).some((code) => isFilled(code, answers[code]));

/** Fields of the question that concern this household. */
export const activeFields = (answers: Answers, { fields = [] }: Question): Field[] =>
  fields.filter(({ when }) => !when || when(answers));

const isRelevant = ({ when }: Question, answers: Answers, choices: Choices) =>
  !when || when(answers, choices);

/** Questions the visitor can tick in the checklist. */
export const checklistItems = (answers: Answers, choices: Choices = {}) =>
  QUESTIONS.filter((question) => question.item && isRelevant(question, answers, choices));

/** Questions to ask, given the answers so far and the ticked lines of the checklist. */
export const activeQuestions = (
  answers: Answers,
  checkedItems: string[],
  choices: Choices = {},
): Question[] =>
  QUESTIONS.filter(
    (question) =>
      isRelevant(question, answers, choices) &&
      (!question.item || checkedItems.includes(question.id)),
  );

/**
 * Changing an answer can make another one impossible (childcare for two, then a single dependent child). The other
 * question is erased: its error, out of sight, would block the calculation.
 */
export function clearInvalidAnswers(answers: Answers, currentQuestion: Question): Answers {
  const { errors } = validateAnswers(answers);
  return QUESTIONS.filter(
    (question) =>
      question !== currentQuestion && questionCodes(question).some((code) => errors[code]),
  ).reduce(eraseAnswers, answers);
}

const roundedTax = (answers: Answers) => {
  const { result } = validateAnswers(answers);
  return result && Math.round(result.netTax);
};

/**
 * What each question adds to the tax or takes off, in the order given. It starts from the tax file without the answers
 * of the guide, so the effects add up to the tax on display. Null when the tax cannot be calculated.
 */
export function questionEffects(answers: Answers, questions: Question[]): (number | null)[] {
  let cumulative: Answers = { ...answers, ...pickAnswers(BLANK_ANSWERS, GUIDE_CODES) };
  let taxBefore = roundedTax(cumulative);
  return questions.map((question) => {
    cumulative = { ...cumulative, ...pickAnswers(answers, questionCodes(question)) };
    const taxAfter = roundedTax(cumulative);
    const effect = taxBefore === null || taxAfter === null ? null : taxAfter - taxBefore;
    taxBefore = taxAfter;
    return effect;
  });
}

/** The option picked during this visit, or the first one that matches the tax file. */
const currentOption = (answers: Answers, { id, options = [] }: Question, choices: Choices) =>
  options.find((option) => option.id === choices[id]) ??
  options.find((option) =>
    entriesOf(option.answers).every(([code, value]) => answers[code] === value),
  );

/** The answer in a few words, for the statement. */
export function answerInWords(answers: Answers, question: Question, choices: Choices = {}): string {
  const option = currentOption(answers, question, choices);
  if (option) return option.label;
  const codes = activeFields(answers, question).map(({ code }) => code);
  // The retirement savings cap is not money spent: it is left out of the payments
  const total = codes
    .filter((code) => !code.startsWith("6P"))
    .reduce((sum, code) => sum + amountOf(answers, code), 0);
  if (!codes.every((code) => isOneOf(INTEGER_BOXES, code))) return formatEuros(total);
  return `${total} ${question.unit}${total > 1 ? "s" : ""}`;
}
