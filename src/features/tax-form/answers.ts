import { TAX_YEARS } from "@/features/tax-engine/tax-years";
import { entriesOf } from "@/lib/entries-of";
import { recordOf } from "@/lib/record-of";

import { type AnswerCode, BIRTH_YEAR_BOXES, CHECKBOXES, NUMERIC_BOXES } from "./boxes";

export type AnswerValue = string | boolean;
/** A whole tax file: what the visitor typed or ticked in every box, blank ones included. */
export type Answers = Record<AnswerCode | "taxYear", AnswerValue>;
/** Some answers only: what a comparison changes, what a question writes. */
export type PartialAnswers = Partial<Answers>;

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
export const amountOf = (answers: Answers, code: AnswerCode) => parseAmount(answers[code]) || 0;

/** Married or in a civil partnership: one return for two. */
export const isCouple = (answers: Answers) =>
  answers.familyStatus === "M" || answers.familyStatus === "O";

export const blankAnswers = (): Answers => ({
  taxYear: TAX_YEARS[0],
  familyStatus: "C",
  residence: "M",
  ...recordOf([...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES], () => ""),
  ...recordOf(CHECKBOXES, () => false),
});

/** Answers of a variant that differ from the base. */
export const changedAnswers = (base: Answers, variant: Answers): PartialAnswers =>
  Object.fromEntries(entriesOf(variant).filter(([code, value]) => base[code] !== value));
