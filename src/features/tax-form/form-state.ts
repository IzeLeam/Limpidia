import { type TaxParameters } from "@/features/tax-engine/parameters";
import { recordOf } from "@/lib/record-of";

import { parseAmount, type Answers } from "./answers";
import {
  BIRTH_YEAR_BOXES,
  type CheckboxCode,
  CHECKBOXES,
  NUMERIC_BOXES,
  type NumberCode,
} from "./boxes";
import { findDisabledBoxes } from "./disabled-boxes";

/** The answers once read, for the rules that check them. A disabled box counts as empty. */
export type FormState = {
  answers: Answers;
  taxParameters: TaxParameters;
  disabledBoxes: Set<string>;
  /** NaN when the box is unreadable. */
  amounts: Record<NumberCode, number>;
  checkboxes: Record<CheckboxCode, boolean>;
  /** Sum of some boxes, leaving out the unreadable ones. */
  total: (...codes: NumberCode[]) => number;
};

export function readForm(answers: Answers, taxParameters: TaxParameters): FormState {
  const disabledBoxes = findDisabledBoxes(answers, taxParameters);
  const amounts = recordOf([...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES], (code) =>
    disabledBoxes.has(code) ? 0 : parseAmount(answers[code]),
  );
  const checkboxes = recordOf(
    CHECKBOXES,
    (code) => !disabledBoxes.has(code) && answers[code] === true,
  );
  const total = (...codes: NumberCode[]) =>
    codes
      .map((code) => amounts[code])
      .filter(Number.isFinite)
      .reduce((sum, amount) => sum + amount, 0);
  return { answers, taxParameters, disabledBoxes, amounts, checkboxes, total };
}
