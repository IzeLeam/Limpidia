import { amountOf, type Answers } from "./answers";
import { rowCodes } from "./grid-rows";

const FOREIGN_INCOME_BOXES = [
  ...rowCodes("foreignWagesWithCredit"),
  ...rowCodes("foreignPensionsWithCredit"),
  "4BK",
  "4BL",
] as const;

/** Total expected in box 8TK: the tax administration refuses the foreign tax credit unless it is exact. */
export const foreignIncomeWithCredit = (answers: Answers, disabledBoxes: Set<string>) =>
  FOREIGN_INCOME_BOXES.filter((code) => !disabledBoxes.has(code)).reduce(
    (total, code) => total + Math.round(amountOf(answers, code)),
    0,
  );
