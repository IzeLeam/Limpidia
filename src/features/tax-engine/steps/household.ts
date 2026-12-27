import { type HouseholdAnswers } from "@/features/tax-engine/answers";

export type Household = {
  /** Married or in a civil partnership: taxed together. */
  couple: boolean;
  /** Number of declarants. Many ceilings are per declarant. */
  adults: 1 | 2;
  widowed: boolean;
  /** Ages reached on 31 December of the income year; 0 when unknown, or without a spouse. */
  declarantAge: number;
  spouseAge: number;
  declarantDisabled: boolean;
  spouseDisabled: boolean;
  /** Everyone attached to the household, whatever the share they give right to. */
  dependants: number;
};

export function describeHousehold(answers: HouseholdAnswers, incomeYear: number): Household {
  const couple = answers.familyStatus === "M" || answers.familyStatus === "O";
  const ageOf = (birthYear: number) => (birthYear > 0 ? incomeYear - birthYear : 0);
  return {
    couple,
    adults: couple ? 2 : 1,
    widowed: answers.familyStatus === "V",
    declarantAge: ageOf(answers["0DA"]),
    spouseAge: couple ? ageOf(answers["0DB"]) : 0,
    declarantDisabled: answers["0AP"],
    spouseDisabled: couple && answers["0AF"],
    dependants: answers["0CF"] + answers["0CH"] + answers["0CR"] + answers["0DJ"] + answers["0DN"],
  };
}
