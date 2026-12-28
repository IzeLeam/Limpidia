import {
  FAMILY_STATUSES,
  RESIDENCES,
  blankAnswers,
  emptyIfZero,
  type Answers,
  type AnswerValue,
  type PartialAnswers,
} from "./answers";
import { BIRTH_YEAR_BOXES, CHECKBOXES, NUMERIC_BOXES, isOneOf } from "./boxes";

const MAX_VALUE_LENGTH = 32;

// Tax files are encrypted in the browser, so no migration can rename their keys: those saved before
// 28 December 2026 are read with these former names, and saved again with the new ones.
const FORMER_KEYS: Record<string, string> = {
  situation: "familyStatus",
  autresRevenus: "otherIncome",
  autresReductions: "otherReductions",
  autresCredits: "otherCredits",
  nonImposable2025: "notTaxable2025",
};

// The tax year is refused on purpose: a file always belongs to the current season
function isAllowedValue(key: string, value: unknown): value is AnswerValue {
  if (isOneOf(CHECKBOXES, key)) return typeof value === "boolean";
  if (typeof value !== "string") return false;
  if (key === "familyStatus") return value in FAMILY_STATUSES;
  if (key === "residence") return value in RESIDENCES;
  const isTextBox = isOneOf(NUMERIC_BOXES, key) || isOneOf(BIRTH_YEAR_BOXES, key);
  return isTextBox && value.length <= MAX_VALUE_LENGTH;
}

/** Changed answers only, as a comparison stores them. Unknown keys and values of the wrong type are dropped. */
export function sanitizePartialAnswers(input: unknown): PartialAnswers {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const answers: Record<string, AnswerValue> = {};
  for (const [storedKey, value] of Object.entries(input)) {
    const key = FORMER_KEYS[storedKey] ?? storedKey;
    if (!isAllowedValue(key, value)) continue;
    answers[key] = isOneOf(NUMERIC_BOXES, key) ? emptyIfZero(String(value)) : value;
  }
  return answers;
}

/** A whole tax file: missing answers get their blank value. */
export const sanitizeAnswers = (input: unknown): Answers => ({
  ...blankAnswers(),
  ...sanitizePartialAnswers(input),
});
