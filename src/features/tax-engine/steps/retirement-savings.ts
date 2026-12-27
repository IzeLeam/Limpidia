import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";
import { type MemberWages } from "./wages";

// Retirement savings (épargne retraite, CGI art. 163 quatervicies): payments, within the cap of each person (code M chap-perp).

/** Caps opened by this year's income, less what is already deducted from the business income: for next year (PERPPLAFV). */
export function nextSavingsCaps(
  answers: HouseholdAnswers,
  wages: MemberWages[],
  { retirementSavings: rules }: TaxParameters,
): number[] {
  const alreadyDeducted = [
    [answers["6OS"], answers["6QS"]],
    [answers["6OT"], answers["6QT"]],
    [answers["6OU"], answers["6QU"]],
  ];
  return alreadyDeducted.map(([companyPlans, others], member) => {
    const tenPercent = roundToEuro(Math.max(0, wages[member].netActivityIncome) * rules.rate);
    const cap = Math.max(rules.min, Math.min(rules.max, tenPercent));
    return Math.max(0, cap - companyPlans - others);
  });
}

type SavingsCapsInput = {
  answers: HouseholdAnswers;
  household: Household;
  wages: MemberWages[];
  nextCaps: number[];
  parameters: TaxParameters;
};

/** This year's caps: those of the tax notice (6PS…), or 4 times the new ones for someone who just moved to France (6QW: PERPPLAFIMPV). */
function currentCaps({ answers, household, wages, nextCaps, parameters }: SavingsCapsInput) {
  if (!answers["6QW"]) return [answers["6PS"], answers["6PT"], answers["6PU"]];
  // A dependant only gets the newcomer ceiling when they are the only one (PERP_BOOL)
  const onlyDependant = household.dependants === 1 && wages[3].gross === 0;
  return nextCaps.map((cap, member) =>
    member < 2 || onlyDependant ? cap * parameters.retirementSavings.newcomers : 0,
  );
}

type Saver = { payments: number; cap: number };

/** Box 6QR: a couple pools its caps, so one can use what the other leaves. */
function deductiblePayments(saver: Saver, spouse: Saver, pooled: boolean) {
  const usesSpouseCap = pooled && saver.payments > saver.cap && spouse.cap > spouse.payments;
  return Math.min(
    saver.payments,
    usesSpouseCap ? saver.cap + spouse.cap - spouse.payments : saver.cap,
  );
}

export type SavingsDeductions = { declarant: number; spouse: number; dependant: number };

export function deductibleSavings(input: SavingsCapsInput): SavingsDeductions {
  const { answers, household } = input;
  const [declarantCap, spouseCap, dependantCap] = currentCaps(input);
  const declarant = { payments: answers["6RS"] + answers["6NS"], cap: declarantCap };
  const spouse = household.couple
    ? { payments: answers["6RT"] + answers["6NT"], cap: spouseCap }
    : { payments: 0, cap: 0 };
  const pooled = household.couple && answers["6QR"];
  return {
    declarant: deductiblePayments(declarant, spouse, pooled),
    spouse: deductiblePayments(spouse, declarant, pooled),
    dependant: Math.min(answers["6RU"] + answers["6NU"], dependantCap),
  };
}
