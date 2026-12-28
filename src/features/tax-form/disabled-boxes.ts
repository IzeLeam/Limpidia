import { type TaxParameters } from "@/features/tax-engine/parameters";

import { amountOf, isCouple, parseAmount, type Answers } from "./answers";
import { type AnswerCode, NEW_LEASE_BOXES, SCHOOLING_BOXES } from "./boxes";
import { DEPENDANT_BIRTH_YEARS, MEMBER_BOXES, PAYMENT_ROWS } from "./grid-rows";

const DEPENDANT_COUNT_BOXES: AnswerCode[] = ["0CF", "0CH", "0CR", "0DJ", "0DN"];
const [, SECOND_DECLARANT, FIRST_DEPENDANT, SECOND_DEPENDANT] = MEMBER_BOXES.map((boxes) =>
  Object.values(boxes),
);
const COUPLE_ONLY_BOXES: AnswerCode[] = [
  ...SECOND_DECLARANT,
  "0AF",
  "0AS",
  "0DB",
  "1HL",
  "6RT",
  "6NT",
  "6PT",
  "6OT",
  "6QT",
  "6QR",
  "7AE",
  ...PAYMENT_ROWS.map(([, [, secondDeclarant]]) => secondDeclarant),
];

type Household = { answers: Answers; dependants: number; taxParameters: TaxParameters };
type DisablingRule = { codes: readonly AnswerCode[]; when: (household: Household) => boolean };

const DISABLING_RULES: DisablingRule[] = [
  { codes: COUPLE_ONLY_BOXES, when: ({ answers }) => !isCouple(answers) },
  {
    codes: ["0BT", "0AL", "0AN", "0AW", "0AG"],
    when: ({ answers }) => isCouple(answers),
  },
  // War widows only: the official site refuses it to everyone else
  { codes: ["0AG"], when: ({ answers }) => answers.familyStatus !== "V" },
  {
    codes: [...FIRST_DEPENDANT, "6RU", "6NU", "6PU", "6OU", "6QU", "7AG", "1HP"],
    when: ({ dependants }) => dependants < 1,
  },
  { codes: [...SECOND_DEPENDANT, "1HQ"], when: ({ dependants }) => dependants < 2 },
  { codes: NEW_LEASE_BOXES, when: ({ taxParameters }) => taxParameters.incomeYear < 2026 },
  // An exception for 2026 income only (loi de finances 2027, art. 7, II)
  { codes: ["notTaxable2025"], when: ({ taxParameters }) => taxParameters.incomeYear !== 2026 },
  {
    codes: SCHOOLING_BOXES,
    when: ({ taxParameters }) => !taxParameters.reductions.schooling.middleSchool,
  },
];

const countDependants = (answers: Answers) =>
  DEPENDANT_COUNT_BOXES.map((code) => parseAmount(answers[code]))
    .filter((count) => Number.isInteger(count) && count > 0)
    .reduce((total, count) => total + count, 0);

/** Birth years beyond the number of dependants declared. */
const spareBirthYears = (answers: Answers) =>
  DEPENDANT_BIRTH_YEARS.flatMap(([countCode, , codes]) =>
    codes.slice(Math.max(0, Math.trunc(amountOf(answers, countCode)))),
  );

/** Boxes that make no sense for this household or this tax year: greyed out, and ignored by the calculation. */
export function findDisabledBoxes(answers: Answers, taxParameters: TaxParameters): Set<string> {
  const household = { answers, dependants: countDependants(answers), taxParameters };
  return new Set([
    ...DISABLING_RULES.filter(({ when }) => when(household)).flatMap(({ codes }) => codes),
    ...spareBirthYears(answers),
  ]);
}
