import { sum } from "@/features/tax-engine/allocation";
import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";
import { type Pensions } from "./pensions";
import { type Wages } from "./wages";

// Tax credits (crédits d'impôt): each rounded, refunded when they exceed the tax (code M: CISYND, CIADCRE, CIGARD, CIGE, CITEC).

export type Credits = {
  unionDues: number;
  homeHelp: number;
  childcare: number;
  riskPrevention: number;
  /** Prélèvement libératoire paid on 2DH, given back on the part covered by the life insurance allowance (EPAV). */
  lifeInsurance: number;
  total: number;
};

type CreditRules = TaxParameters["credits"];

/** Union dues, up to 1 % of each person's gross wages and pensions; nothing with actual expenses (BCOS, IND_10). */
function unionDuesCredit(
  answers: HouseholdAnswers,
  wages: Wages,
  pensions: Pensions,
  rules: CreditRules["unionDues"],
) {
  const cappedDues = (dues: number, members: number[]) => {
    if (members.some((member) => wages.members[member].deductsActualExpenses)) return 0;
    const income = sum(
      members.map((member) => wages.members[member].gross + pensions.members[member].gross),
    );
    return Math.min(dues, roundToEuro(rules.incomeLimit * income));
  };
  return roundToEuro(
    rules.rate *
      (cappedDues(answers["7AC"], [0]) +
        cappedDues(answers["7AE"], [1]) +
        cappedDues(answers["7AG"], [2, 3])),
  );
}

/** The cap rises with children, members aged 65 or more, and ascendants who receive the APA allowance (BADCRE). */
function homeHelpCap(
  answers: HouseholdAnswers,
  household: Household,
  rules: CreditRules["homeHelp"],
) {
  if (answers["7DG"]) return rules.disabilityCap;
  const increases =
    Number(household.declarantAge >= rules.increaseAge) +
    Number(household.spouseAge >= rules.increaseAge) +
    answers["0CF"] +
    answers["0DJ"] +
    answers["0DN"] +
    answers["0CH"] / 2 +
    answers["7DL"];
  const firstYear = answers["7DQ"];
  return Math.min(
    (firstYear ? rules.firstYearCap : rules.cap) + rules.increase * increases,
    firstYear ? rules.firstYearIncreasedCap : rules.increasedCap,
  );
}

function homeHelpCredit(
  answers: HouseholdAnswers,
  household: Household,
  rules: CreditRules["homeHelp"],
) {
  const expenses = Math.max(0, answers["7DB"] - answers["7DR"]); // net of the aids received
  return roundToEuro(Math.min(expenses, homeHelpCap(answers, household, rules)) * rules.rate);
}

/** Children under six, a single rounding on the total (BRFG, RFG1). */
function childcareCredit(answers: HouseholdAnswers, rules: CreditRules["childcare"]) {
  const fullTime = [answers["7GA"], answers["7GB"], answers["7GC"]];
  const sharedCustody = [answers["7GE"], answers["7GF"], answers["7GG"]];
  return roundToEuro(
    (sum(fullTime.map((expenses) => Math.min(expenses, rules.perChildCap))) +
      sum(sharedCustody.map((expenses) => Math.min(expenses, rules.sharedCustodyCap)))) *
      rules.rate,
  );
}

/** shortcut: PPRT cap of 20,000 € without the expenses of the previous years (V_BTPRT*), to be asked if the case comes up. */
const riskPreventionCredit = (answers: HouseholdAnswers, rules: CreditRules["riskPrevention"]) =>
  roundToEuro(Math.min(answers["7WL"], rules.cap) * rules.rate) +
  roundToEuro(answers["7WR"] * rules.rate);

type CreditsInput = {
  answers: HouseholdAnswers;
  household: Household;
  wages: Wages;
  pensions: Pensions;
  lifeInsuranceAllowanceOn2DH: number;
  parameters: TaxParameters;
};

export function computeCredits({
  answers,
  household,
  wages,
  pensions,
  lifeInsuranceAllowanceOn2DH,
  parameters: { credits: rules, investmentIncome },
}: CreditsInput): Credits {
  const unionDues = unionDuesCredit(answers, wages, pensions, rules.unionDues);
  const homeHelp = homeHelpCredit(answers, household, rules.homeHelp);
  const childcare = childcareCredit(answers, rules.childcare);
  const riskPrevention = riskPreventionCredit(answers, rules.riskPrevention);
  const lifeInsurance = roundToEuro(lifeInsuranceAllowanceOn2DH * investmentIncome.prepaidLevy);
  return {
    unionDues,
    homeHelp,
    childcare,
    riskPrevention,
    lifeInsurance,
    total: unionDues + homeHelp + childcare + riskPrevention + lifeInsurance + answers.otherCredits,
  };
}

/** Plafonnement global des niches: the advantage above the cap is added back to the tax (AVPLAF13A). */
export const taxBreaksClawback = (
  rentalSchemeReduction: number,
  credits: Credits,
  { taxBreaksCap }: TaxParameters,
) => Math.max(0, rentalSchemeReduction + credits.homeHelp + credits.childcare - taxBreaksCap);
