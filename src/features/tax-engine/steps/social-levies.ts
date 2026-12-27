import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type InvestmentIncome } from "./investment-income";
import { type RentalIncome } from "./rental-income";

// Social levies (prélèvements sociaux) on rents, capital gains and annuities: on the tax notice, but not part of the
// income tax (code M: RDRFPS, CSGCTD, MPSOL). "CSG - CRDS" is the first of the two lines, "prélèvement de solidarité" the second.

export type SocialLevies = {
  /** Capital gains, annuities and investment income the bank has not levied. */
  investmentBase: number;
  unwithheldInvestmentIncome: number;
  rentalCsgCrds: number;
  investmentCsgCrds: number;
  solidarityLevy: number;
  foreignCredit: number;
  total: number;
  /** Really due: nothing under the collection threshold. */
  due: number;
  alreadyPaid: number;
  balance: number;
  /** Box 6DE of next year's return. */
  nextYearDeductibleCsg: number;
};

type SocialLeviesInput = {
  answers: HouseholdAnswers;
  rental: RentalIncome;
  investments: InvestmentIncome;
  domesticAnnuities: number;
  parameters: TaxParameters;
};

/**
 * Interest, dividends and life insurance: the bank withholds the levies. Once one of the boxes that say so is filled in,
 * the rest is due on the notice (RDRCM1); without any, we assume that everything was withheld.
 */
function unwithheldInvestmentIncome(answers: HouseholdAnswers, grossInvestments: number) {
  const alreadyLevied = answers["2BH"] + answers["2CG"] + answers["2DF"] + answers["2DG"];
  return alreadyLevied > 0 ? Math.max(0, grossInvestments + answers["2DM"] - alreadyLevied) : 0;
}

export function computeSocialLevies({
  answers,
  rental,
  investments,
  domesticAnnuities,
  parameters: { socialLevies: rates, collectionThreshold },
}: SocialLeviesInput): SocialLevies {
  const unwithheld = unwithheldInvestmentIncome(answers, investments.gross);
  const investmentBase = answers["3VG"] + domesticAnnuities + unwithheld;

  const rentalCsgCrds = roundToEuro(rental.net * rates.csgCrds);
  // 2DI only bears the CSG and the CRDS
  const investmentCsgCrds = roundToEuro(
    (investmentBase + answers["2DI"]) * rates.investmentCsgCrds,
  );
  const solidarityLevy = roundToEuro((rental.net + investmentBase) * rates.solidarity);
  // Foreign rents with a credit equal to the French tax: it covers the social levies too (CICSG, CIPSOL)
  const foreignCredit =
    Math.min(
      rentalCsgCrds + investmentCsgCrds,
      roundToEuro(rental.foreignCreditBase * rates.csgCrds),
    ) + Math.min(solidarityLevy, roundToEuro(rental.foreignCreditBase * rates.solidarity));
  const total = rentalCsgCrds + investmentCsgCrds + solidarityLevy - foreignCredit;

  // Under the threshold nothing is due, and the instalments are given back in full
  const due = total >= collectionThreshold ? total : 0;
  const alreadyPaid = answers["8HX"] - answers["8HZ"] + answers["8IX"] - answers["8IZ"];

  // Only the CSG on income taxed at the scale is deductible, so not on capital gains under the flat tax
  const incomeAtScale =
    Math.max(0, rental.net - rental.foreignCreditBase) +
    domesticAnnuities +
    (answers["2OP"] ? answers["3VG"] + unwithheld : 0);

  return {
    investmentBase,
    unwithheldInvestmentIncome: unwithheld,
    rentalCsgCrds,
    investmentCsgCrds,
    solidarityLevy,
    foreignCredit,
    total,
    due,
    alreadyPaid,
    balance: due - alreadyPaid,
    nextYearDeductibleCsg: due > 0 ? roundToEuro(incomeAtScale * rates.deductibleCsg) : 0,
  };
}
