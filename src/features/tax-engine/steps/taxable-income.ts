import { type TaxParameters } from "@/features/tax-engine/parameters";

import { type Household } from "./household";

export type TaxableIncome = {
  seniorAllowance: number;
  marriedChildrenAllowance: number;
  /** Revenu net imposable. */
  amount: number;
};

/** Allowance for each declarant aged 65 or disabled, doubled for the lowest incomes (CGI art. 157 bis; code M: ABTPA). */
export function computeSeniorAllowance(
  netGlobalIncome: number,
  household: Household,
  { seniorAllowance: rules, ages }: TaxParameters,
) {
  const entitled =
    Number(household.declarantAge >= ages.seniors || household.declarantDisabled) +
    Number(household.spouseAge >= ages.seniors || household.spouseDisabled);
  if (netGlobalIncome > rules.singleAllowanceIncome) return 0;
  return entitled * (netGlobalIncome <= rules.doubleAllowanceIncome ? 2 : 1) * rules.amount;
}

/** Special allowances, then taxable income (code M chap-7: RI1, ABTPA, ABTMA). */
export function computeTaxableIncome(
  netGlobalIncome: number,
  /** Box 0DN: children with a family of their own, attached to the household. */
  marriedChildren: number,
  household: Household,
  parameters: TaxParameters,
): TaxableIncome {
  const seniorAllowance = computeSeniorAllowance(netGlobalIncome, household, parameters);
  const marriedChildrenAllowance = marriedChildren * parameters.marriedChildAllowance;
  return {
    seniorAllowance,
    marriedChildrenAllowance,
    amount: Math.max(0, netGlobalIncome - seniorAllowance - marriedChildrenAllowance),
  };
}
