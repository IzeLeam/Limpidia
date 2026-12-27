import { sum } from "@/features/tax-engine/allocation";
import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type InvestmentIncome } from "./investment-income";
import { exceptionalQuarter } from "./progressive-tax";

type ReferenceIncomeInput = {
  answers: HouseholdAnswers;
  taxableIncome: number;
  exemptIncomeForRate: number;
  investments: InvestmentIncome;
  /** Of each member: lump sum pensions, and exempt wages. */
  lumpSumPensions: number[];
  exemptWages: number[];
  retirementSavings: number;
};

/**
 * Revenu fiscal de référence (code M: REVKIRE = RB01 + BPCAPTAX + XHSUP + XPRIM + XPOUR + RCMIMPTN + APERP…):
 * taxable income, plus what is taxed elsewhere, exempt or deducted.
 */
export function computeReferenceIncome({
  answers,
  taxableIncome,
  exemptIncomeForRate,
  investments,
  lumpSumPensions,
  exemptWages,
  retirementSavings,
}: ReferenceIncomeInput) {
  // Flat tax bases, income that already bore the prélèvement libératoire (2DH, 2XX, 2VM), exempt income of
  // people posted to France (2DM)
  const investmentsTaxedElsewhere =
    investments.flatTaxBase + answers["2DH"] + answers["2XX"] + answers["2VM"] + answers["2DM"];
  return roundToEuro(
    Math.max(
      0,
      taxableIncome +
        exemptIncomeForRate +
        investments.dividendAllowance + // added back: CGI art. 1417 IV
        exceptionalQuarter(answers["0XX"]) + // QUOKIRE, TERPQ4
        sum(lumpSumPensions.map((pension, member) => pension + exemptWages[member])) +
        investmentsTaxedElsewhere +
        retirementSavings,
    ),
  );
}
