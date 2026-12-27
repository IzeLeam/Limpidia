import { sum } from "@/features/tax-engine/allocation";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundDown, roundToEuro } from "@/features/tax-engine/rounding";

import { type MemberPensions, type Pensions } from "./pensions";
import { type RentalIncome } from "./rental-income";
import { type MemberWages, type Wages } from "./wages";

const MAX_RATE = 80;

type WithholdingInput = {
  taxAfterDiscount: number;
  grossIncome: number;
  wages: Wages;
  pensions: Pensions;
  annuities: number;
  rental: RentalIncome;
  parameters: TaxParameters;
};

const salariesOf = (incomes: MemberWages["incomes"]) =>
  incomes.wages +
  incomes.unemployment +
  incomes.householdEmployers +
  incomes.overtime +
  incomes.valueSharingBonus;

/** Withheld by the payer: gross in the base of the rate (TSTAUXRAS), allowance of childminders included. */
const grossWithheldIncome = (wages: MemberWages, { incomes, retirementPlan }: MemberPensions) =>
  salariesOf(wages.incomes) +
  wages.childminders +
  (incomes.pensions + incomes.disability) +
  retirementPlan;

const netWithheldIncome = (wages: MemberWages, { netIncomes, retirementPlan }: MemberPensions) =>
  Math.max(0, salariesOf(wages.netIncomes)) +
  Math.max(0, netIncomes.pensions + netIncomes.disability + retirementPlan);

/** Paid by instalments (royalties, other foreign income, alimony): net in the base (REVACOMP). */
const instalmentIncomeOf = (wages: MemberWages, { netIncomes }: MemberPensions) =>
  Math.max(0, wages.netIncomes.foreignWages) +
  Math.max(0, wages.netIncomes.authorRights) +
  Math.max(0, netIncomes.foreignPensions + netIncomes.alimony);

/**
 * Household withholding rate in percent, applied from next September (CGI art. 204 H, BOI-IR-PAS-20-20-10).
 * Foreign income with a credit equal to the French tax stays out of it, rents included (RFTAUXF).
 * shortcut: "other income" is treated as out of the scope of the withholding.
 */
export function computeWithholdingRate({
  taxAfterDiscount,
  grossIncome,
  wages,
  pensions,
  annuities,
  rental,
  parameters,
}: WithholdingInput) {
  const sumOverMembers = (incomeOf: (wages: MemberWages, pensions: MemberPensions) => number) =>
    sum(wages.members.map((member, index) => incomeOf(member, pensions.members[index])));

  const instalmentIncome =
    sumOverMembers(instalmentIncomeOf) + annuities + (rental.net - rental.netForeignWithCredit);
  const base = sumOverMembers(grossWithheldIncome) + instalmentIncome;
  if (taxAfterDiscount < parameters.collectionThreshold || base <= 0) return 0;

  const shareInScope =
    grossIncome > 0
      ? Math.min(1, (sumOverMembers(netWithheldIncome) + instalmentIncome) / grossIncome)
      : 0;
  const rate = roundToEuro(taxAfterDiscount * shareInScope) / base;
  return Math.min(MAX_RATE, roundToEuro(roundDown(rate * 10000) / 10) / 10);
}
