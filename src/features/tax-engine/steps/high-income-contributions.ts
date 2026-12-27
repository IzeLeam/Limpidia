import { sum } from "@/features/tax-engine/allocation";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";

type CehrInput = {
  /** Reference income with the exceptional income in full (QUOKIREHR). */
  income: number;
  exemptIncomeForRate: number;
  household: Household;
  parameters: TaxParameters;
};

/**
 * CEHR, contribution exceptionnelle sur les hauts revenus (CGI art. 223 sexies).
 * shortcut: without the smoothing of art. 223 sexies II (income 1.5 times the average of the two previous years),
 * which would need those two incomes.
 */
export function computeCehr({
  income,
  exemptIncomeForRate,
  household: { adults },
  parameters,
}: CehrInput) {
  const contribution = roundToEuro(
    sum(
      parameters.highIncome.taxBands.map(
        ([lower, upper, rate]) =>
          Math.max(0, Math.min(income, upper * adults) - lower * adults) * rate,
      ),
    ),
  );
  // With an effective rate, only the part that matches the income taxed in France is due (CHRTEFF)
  return exemptIncomeForRate > 0 && contribution > 0
    ? roundToEuro((contribution * (income - exemptIncomeForRate)) / income)
    : contribution;
}

type CdhrInput = {
  /** Reference income without the exempt income of people posted to France (2DM). */
  income: number;
  /** Tax already due, some tax breaks added back (IMPCDHR, CDHRRICI). */
  comparedTax: number;
  household: Household;
  parameters: TaxParameters;
};

/** CDHR, contribution différentielle sur les hauts revenus (CGI art. 224): tops the tax up to 20 % of the income (COTCDH − IMPCDHR). */
export function computeCdhr({ income, comparedTax, household, parameters }: CdhrInput) {
  const { threshold, minimum: rules } = parameters.highIncome;
  const { couple, adults, dependants } = household;
  if (income <= threshold * adults) return 0;
  const fullMinimum = roundToEuro(income * rules.rate);
  // Gradual start just above the threshold
  const taperedMinimum =
    income < rules.taperEnd * adults
      ? roundToEuro(Math.max(0, income - threshold * adults) * rules.taperRate)
      : Infinity;
  const taxWithIncreases =
    comparedTax + (couple ? rules.coupleIncrease : 0) + rules.perPersonIncrease * dependants;
  return Math.max(0, Math.min(fullMinimum, taperedMinimum) - taxWithIncreases);
}
