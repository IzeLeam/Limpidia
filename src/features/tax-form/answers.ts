import { TAX_YEARS } from "@/features/tax-engine/tax-years";

import { BIRTH_YEAR_BOXES, CHECKBOXES, NUMERIC_BOXES } from "./boxes";

export type AnswerValue = string | boolean;
/** What the visitor typed or ticked, by box code, plus taxYear, familyStatus and residence. */
export type Answers = Record<string, AnswerValue>;

export const FAMILY_STATUSES = {
  M: "Marié(e)s",
  O: "Pacsé(e)s",
  C: "Célibataire ou union libre",
  D: "Divorcé(e) ou séparé(e)",
  V: "Veuf ou veuve",
};
export const RESIDENCES = {
  M: "Métropole",
  I: "Guadeloupe, Martinique ou Réunion",
  G: "Guyane, Mayotte",
};

/** "35 000,50" → 35000.5, empty → 0, NaN when it is not a number. */
export const parseAmount = (value: unknown) =>
  Number(
    String(value ?? "")
      .replace(/\s/g, "")
      .replace(",", "."),
  );

/** An empty box means zero, and zero is always stored empty. */
export const emptyIfZero = (value: string) => (parseAmount(value) === 0 ? "" : value);

/** Amount of a box, 0 when it is empty or unreadable. */
export const amountOf = (answers: Answers, code: string) => parseAmount(answers[code]) || 0;

/** Married or in a civil partnership: one return for two. */
export const isCouple = (answers: Answers) =>
  answers.familyStatus === "M" || answers.familyStatus === "O";

export const blankAnswers = (): Answers => ({
  taxYear: TAX_YEARS[0],
  familyStatus: "C",
  residence: "M",
  ...Object.fromEntries([...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES].map((code) => [code, ""])),
  ...Object.fromEntries(CHECKBOXES.map((code) => [code, false])),
});

/** Answers of a variant that differ from the base. */
export const changedAnswers = (base: Answers, variant: Answers): Answers =>
  Object.fromEntries(Object.entries(variant).filter(([code, value]) => base[code] !== value));
