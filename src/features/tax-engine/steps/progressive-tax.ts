import { type Bracket, type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type HouseholdShares } from "./household-shares";

// Progressive scale and cap on the family quotient (code M: IS011, IS021, IN01 = max(IS011, IS021 - PLA)).

export type ProgressiveTax = {
  incomePerShare: number;
  /** Tax with all the shares, before the cap. */
  scaleTax: number;
  /** Tax with the base shares only, less the most the other shares can save. */
  uncappedReferenceTax: number;
  /** What the cap adds to the tax. */
  capEffect: number;
  exceptionalIncomeTax: number;
  /** What the effective rate takes off: the tax on exempt income. */
  effectiveRateEffect: number;
  grossTax: number;
  /** The cap applies, without the complements (code M: PLAFQF). */
  isCapped: boolean;
};

export function taxPerShare(incomePerShare: number, brackets: readonly Bracket[]) {
  return brackets.reduce(
    (tax, [lower, upper, rate]) =>
      incomePerShare > lower ? tax + (Math.min(incomePerShare, upper) - lower) * rate : tax,
    0,
  );
}

/** The extra shares lower the tax down to a floor: the tax with the base shares, less the cap. */
function cappedTax(
  income: number,
  { shares, baseShares, cap, complement }: HouseholdShares,
  brackets: readonly Bracket[],
) {
  const taxWith = (count: number) =>
    roundToEuro(taxPerShare(roundToEuro(income) / count, brackets) * count);
  const scale = taxWith(shares);
  const reference = taxWith(baseShares);
  return { scale, reference, gross: Math.max(scale, reference - (cap + complement)) };
}

type ProgressiveTaxInput = {
  taxableIncome: number;
  /** Not taxed, but raises the rate of the rest (taux effectif: RB01). */
  exemptIncome: number;
  /** Box 0XX. */
  exceptionalIncome: number;
  shares: HouseholdShares;
  parameters: TaxParameters;
};

/** A quarter of the exceptional income enters the scale, and the extra tax counts four times (système du quotient). */
export const exceptionalQuarter = (exceptionalIncome: number) => Math.floor(exceptionalIncome / 4);

export function computeProgressiveTax({
  taxableIncome,
  exemptIncome,
  exceptionalIncome,
  shares,
  parameters: { brackets },
}: ProgressiveTaxInput): ProgressiveTax {
  // shortcut: exempt income is simply added to the taxable income; the code M works the whole income out again (chap-teff),
  // which differs when an allowance depends on the income
  const incomeForRate = taxableIncome + exemptIncome;
  const tax = cappedTax(incomeForRate, shares, brackets);

  // 4 × (tax with a quarter of it − tax without) (RPQ4, IQUOTOT1, IPQ41)
  const withQuarter = incomeForRate + exceptionalQuarter(exceptionalIncome);
  const exceptionalIncomeTax =
    exceptionalIncome > 0
      ? roundToEuro(4 * (cappedTax(withQuarter, shares, brackets).gross - tax.gross))
      : 0;

  // Effective rate: only the part of the tax that matches the taxable income is due (ID11)
  const taxBeforeProration = tax.gross + exceptionalIncomeTax;
  const grossTax =
    exemptIncome > 0
      ? roundToEuro(
          (taxBeforeProration * roundToEuro(taxableIncome + exceptionalIncome)) /
            roundToEuro(incomeForRate + exceptionalIncome),
        )
      : taxBeforeProration;

  return {
    incomePerShare: incomeForRate / shares.shares,
    scaleTax: tax.scale,
    uncappedReferenceTax: tax.reference - (shares.cap + shares.complement),
    capEffect: tax.gross - tax.scale,
    exceptionalIncomeTax,
    effectiveRateEffect: taxBeforeProration - grossTax,
    grossTax,
    isCapped: tax.reference - shares.cap > tax.scale,
  };
}
