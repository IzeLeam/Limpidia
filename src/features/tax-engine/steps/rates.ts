import { type Bracket } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

/** Part of the income of one share that falls in each bracket. */
export type TaxBand = { lower: number; upper: number; rate: number; amount: number; tax: number };

export const splitByBracket = (incomePerShare: number, brackets: readonly Bracket[]): TaxBand[] =>
  brackets
    .filter(([lower]) => incomePerShare > lower)
    .map(([lower, upper, rate]) => {
      const amount = Math.min(incomePerShare, upper) - lower;
      return { lower, upper, rate, amount, tax: amount * rate };
    });

/** Marginal rate in percent: rate of the highest bracket reached (code M: WTXMARJ). */
export function marginalRate(incomePerShare: number, brackets: readonly Bracket[]) {
  const income = roundToEuro(incomePerShare);
  const reached = brackets.filter(([lower]) => income > lower);
  return reached.reduce((_, [, , rate]) => rate, 0) * 100;
}

/** Net tax in percent of the household's income, income under the flat tax included. */
export const averageRate = (netTax: number, income: number) =>
  income > 0 ? (Math.max(0, netTax) / income) * 100 : 0;
