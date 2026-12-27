import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";

export type NetTax = {
  beforeCredits: number;
  foreignSecuritiesCredit: number;
  /** Too small to be collected. */
  uncollected: number;
  amount: number;
};

type HighIncomeContribution = { amount: number; income: number };

/** Credit equal to the French tax: it also covers the foreign income's share of both contributions (BCICHR, CICDHRD). */
export function creditOnContributions(
  contributions: HighIncomeContribution[],
  foreignCreditBase: number,
) {
  return contributions.reduce(
    (credit, { amount, income }) =>
      amount > 0 ? credit + roundToEuro((amount * foreignCreditBase) / income) : credit,
    0,
  );
}

type NetTaxInput = {
  /** Tax after reductions, flat tax and tax on lump sum pensions. */
  incomeTaxes: number;
  /** Tax breaks above their cap, high income contributions, past reductions to give back (8TF). */
  additions: number[];
  /** Box 2AB: tax withheld abroad on securities. */
  foreignSecuritiesTax: number;
  /** On the high income contributions, for foreign income. */
  highIncomeCredit: number;
  refundableCredits: number;
  parameters: TaxParameters;
};

export function computeNetTax({
  incomeTaxes,
  additions,
  foreignSecuritiesTax,
  highIncomeCredit,
  refundableCredits,
  parameters,
}: NetTaxInput): NetTax {
  const beforeCredits = additions.reduce((tax, addition) => tax + addition, incomeTaxes);
  const foreignSecuritiesCredit = Math.min(foreignSecuritiesTax, incomeTaxes); // CIRCMAVFT
  const credits = foreignSecuritiesCredit + highIncomeCredit + refundableCredits;
  const due = beforeCredits - credits;
  // Not collected under 61 € before credits, 12 € after them. A refund is still reduced by the tax, however small (IRN8EA)
  const belowThreshold =
    beforeCredits < parameters.collectionThreshold ||
    (credits > 0 && due < parameters.collectionThresholdAfterCredits);
  const uncollected = belowThreshold ? Math.max(0, due) : 0;
  return {
    beforeCredits,
    foreignSecuritiesCredit,
    uncollected,
    amount: due - uncollected,
  };
}

export type Payments = { withheld: number; instalments: number; refunds: number; balance: number };

/** What is left to pay: net tax less the withholding, the instalments, the 12.8 % paid on investments (2CK) and the January advance (8EA). */
export function settlePayments(
  answers: HouseholdAnswers,
  { couple }: Household,
  netTax: number,
): Payments {
  const withheld = answers["8HV"] + (couple ? answers["8IV"] : 0);
  const instalments = answers["8HW"] + (couple ? answers["8IW"] : 0);
  const refunds = answers["8HY"] + (couple ? answers["8IY"] : 0);
  return {
    withheld,
    instalments,
    refunds,
    balance: netTax - withheld - instalments + refunds - answers["2CK"] + answers["8EA"],
  };
}
