import { type TaxParameters } from "@/features/tax-engine/parameters";

import { parseAmount, type Answers } from "./answers";
import { type AnswerCode, BIRTH_YEAR_BOXES, CHECKBOXES, NUMERIC_BOXES } from "./boxes";
import { findDisabledBoxes } from "./disabled-boxes";

/** The answers once read, for the rules that check them. A disabled box counts as empty. */
export type FormState = {
  answers: Answers;
  taxParameters: TaxParameters;
  disabledBoxes: Set<string>;
  /** NaN when the box is unreadable. */
  amounts: Record<string, number>;
  checkboxes: Record<string, boolean>;
  /** Sum of some boxes, leaving out the unreadable ones. */
  total: (...codes: AnswerCode[]) => number;
};

export function readForm(answers: Answers, taxParameters: TaxParameters): FormState {
  const disabledBoxes = findDisabledBoxes(answers, taxParameters);
  const amounts = Object.fromEntries(
    [...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES].map((code) => [
      code,
      disabledBoxes.has(code) ? 0 : parseAmount(answers[code]),
    ]),
  );
  const checkboxes = Object.fromEntries(
    CHECKBOXES.map((code) => [code, !disabledBoxes.has(code) && answers[code] === true]),
  );
  const total = (...codes: AnswerCode[]) =>
    codes
      .map((code) => amounts[code])
      .filter(Number.isFinite)
      .reduce((sum, amount) => sum + amount, 0);
  return { answers, taxParameters, disabledBoxes, amounts, checkboxes, total };
}
