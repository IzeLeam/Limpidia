import { offsetInOrder } from "@/features/tax-engine/allocation";
import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type InvestmentIncome } from "./investment-income";
import { type SavingsDeductions } from "./retirement-savings";

// Deductions from the global income (charges déductibles), each within what is left of it
// (code M: RBG2, RBL1, RPALE, RPALP, RDDIV, RD6DG, APERP).

export type GlobalIncome = {
  deductibleCsg: number;
  alimonyPaid: number;
  otherDeductions: number;
  retirementSavings: number;
  deductedCharges: number;
  /** Revenu net global, rounded. */
  net: number;
};

type GlobalIncomeInput = {
  answers: HouseholdAnswers;
  /** Total income of all categories, less the rental loss. */
  incomeAfterLosses: number;
  investments: InvestmentIncome;
  savings: SavingsDeductions;
  parameters: TaxParameters;
};

/** CSG already withheld by the bank: deductible the same year when that income is taxed at the scale (DDCSG). */
function csgOnInvestments(answers: HouseholdAnswers, grossInvestments: number, rate: number) {
  const alreadyLevied = answers["2OP"]
    ? Math.min(
        answers["2BH"] + answers["2DF"],
        grossInvestments + answers["2DM"] - answers["2GO"] - answers["2TQ"],
      )
    : Math.min(answers["2DF"], answers["2CH"] + answers["2YY"] + answers["2VN"]);
  return roundToEuro(alreadyLevied * rate);
}

/** Alimony to adult children, capped for each child. The first two were set before 2006 and are increased. */
function alimonyToAdultChildren(
  answers: HouseholdAnswers,
  { pre2006AlimonyFactor, marriedChildAllowance: capPerChild }: TaxParameters,
) {
  return (
    Math.min(roundToEuro(answers["6GI"] * pre2006AlimonyFactor), capPerChild) +
    Math.min(roundToEuro(answers["6GJ"] * pre2006AlimonyFactor), capPerChild) +
    Math.min(answers["6EL"], capPerChild) +
    Math.min(answers["6EM"], capPerChild)
  );
}

export function computeGlobalIncome({
  answers,
  incomeAfterLosses,
  investments,
  savings,
  parameters,
}: GlobalIncomeInput): GlobalIncome {
  const { deductibleCsg: csgRate } = parameters.socialLevies;
  // Order of the code M: it decides which deductions are lost when the income is too low
  const { used } = offsetInOrder(Math.max(0, incomeAfterLosses), {
    csg: answers["6DE"] + csgOnInvestments(answers, investments.gross, csgRate),
    adultChildren: alimonyToAdultChildren(answers, parameters),
    otherAlimony: roundToEuro(answers["6GP"] * parameters.pre2006AlimonyFactor) + answers["6GU"],
    miscellaneous: answers["6DD"],
    historicBuildings: answers["6DG"],
    declarantSavings: savings.declarant,
    spouseSavings: savings.spouse,
    dependantSavings: savings.dependant,
  });

  const alimonyPaid = used.adultChildren + used.otherAlimony;
  const otherDeductions = used.miscellaneous + used.historicBuildings;
  const retirementSavings = used.declarantSavings + used.spouseSavings + used.dependantSavings;
  const deductedCharges = used.csg + alimonyPaid + otherDeductions + retirementSavings;
  return {
    deductibleCsg: used.csg,
    alimonyPaid,
    otherDeductions,
    retirementSavings,
    deductedCharges,
    net: roundToEuro(Math.max(0, incomeAfterLosses - deductedCharges)),
  };
}
