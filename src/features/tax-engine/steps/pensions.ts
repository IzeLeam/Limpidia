import { deductProRata, sum } from "@/features/tax-engine/allocation";
import { type HouseholdAnswers, type MemberAnswers } from "@/features/tax-engine/answers";
import { ANNUITY_BOXES, ANNUITY_CREDIT_BOXES } from "@/features/tax-engine/boxes";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

// Pensions: 10 % allowance with a minimum per pensioner and a cap for the household (code M chap-88: APB, PL_PB, ABPR).

type PensionIncomes = {
  pensions: number;
  foreignPensionsWithCredit: number;
  foreignPensions: number;
  disability: number;
  alimony: number;
};

export type MemberPensions = {
  gross: number;
  allowance: number;
  /** Incomes before and after the allowance. */
  incomes: PensionIncomes;
  netIncomes: PensionIncomes;
  /** Lump sums from a retirement savings plan (1AI…), taxed without allowance (PRNNV). */
  retirementPlan: number;
};

export type Pensions = { members: MemberPensions[]; allowance: number; net: number };

/** A pensioner's allowance before the household cap. */
type UncappedAllowance = { gross: number; amount: number; isMinimum: boolean };

function uncappedAllowance(gross: number, { rate, min }: TaxParameters["pensions"]) {
  const tenPercent = roundToEuro(gross * rate);
  const minimum = Math.min(min, gross);
  return {
    gross,
    amount: gross > 0 ? Math.max(minimum, tenPercent) : 0,
    isMinimum: minimum >= tenPercent,
  };
}

/**
 * shortcut: the lower cap of the LF 2027 (art. 7) applies to the part of retirement pensions in each allowance;
 * to be checked against the code M 2026 when it is published.
 */
function householdCap(
  incomes: PensionIncomes[],
  allowances: UncappedAllowance[],
  { cap, retirementPensionCap }: TaxParameters["pensions"],
) {
  if (!retirementPensionCap) return cap;
  const total = sum(allowances.map(({ amount }) => amount));
  const onRetirementPensions = sum(
    allowances.map(({ gross, amount }, member) => {
      const { pensions, foreignPensionsWithCredit, foreignPensions } = incomes[member];
      const retirementPensions = pensions + foreignPensionsWithCredit + foreignPensions;
      return gross > 0 ? (amount * retirementPensions) / gross : 0;
    }),
  );
  return roundToEuro(
    Math.min(
      cap,
      total - onRetirementPensions + Math.min(onRetirementPensions, retirementPensionCap),
    ),
  );
}

/** Pensioners at the minimum keep it, the others share what is left of the cap; the last one gets the remainder. */
function shareCap(allowances: UncappedAllowance[], cap: number): number[] {
  const amountsOf = (list: UncappedAllowance[]) => sum(list.map(({ amount }) => amount));
  const total = Math.min(amountsOf(allowances), cap);
  const leftAfterMinimums = Math.max(
    0,
    roundToEuro(cap - amountsOf(allowances.filter(({ isMinimum }) => isMinimum))),
  );
  const toShare = amountsOf(allowances.filter(({ isMinimum }) => !isMinimum));
  let allocated = 0;
  return allowances.map(({ amount, isMinimum }, member) => {
    const isLast = member > 0 && !allowances.slice(member + 1).some(({ gross }) => gross > 0);
    const share = isMinimum
      ? amount
      : Math.min(amount, toShare > 0 ? (leftAfterMinimums * amount) / toShare : 0);
    const part = isLast ? Math.max(0, total - allocated) : roundToEuro(share);
    allocated += part;
    return part;
  });
}

export function computePensions(
  members: MemberAnswers[],
  /** Box notTaxable2025: exempts from the lower cap of the LF 2027 (art. 7, II). */
  notTaxable2025: boolean,
  { pensions: rules }: TaxParameters,
): Pensions {
  const incomes = members.map((member): PensionIncomes => ({
    // Order of the code M (APR1AS…), which decides who gets the rounding remainder
    pensions: member.pensions,
    foreignPensionsWithCredit: member.foreignPensionsWithCredit,
    foreignPensions: member.foreignPensions,
    disability: member.disability,
    alimony: member.alimony,
  }));
  const uncapped = incomes.map((income) => uncappedAllowance(sum(Object.values(income)), rules));
  const cap = notTaxable2025 ? rules.cap : householdCap(incomes, uncapped, rules);
  const allowances = shareCap(uncapped, cap);
  const pensions = members.map(({ retirementPlan }, member): MemberPensions => ({
    gross: uncapped[member].gross,
    allowance: allowances[member],
    incomes: incomes[member],
    netIncomes: deductProRata(allowances[member], incomes[member]),
    retirementPlan,
  }));
  return {
    members: pensions,
    allowance: sum(allowances),
    net: sum(
      pensions.map(({ gross, allowance, retirementPlan }) => gross - allowance + retirementPlan),
    ),
  };
}

export type LumpSumPensions = { netByMember: number[]; tax: number };

/** Pensions paid as a lump sum (1AT…): 7.5 % after a 10 % allowance, dependants together (IPCAPTAXV, C, P). */
export function taxLumpSumPensions(
  members: MemberAnswers[],
  { pensions, lumpSumPensions: rate }: TaxParameters,
): LumpSumPensions {
  const netByMember = members.map(
    ({ lumpSumPensions }) => lumpSumPensions - roundToEuro(lumpSumPensions * pensions.rate),
  );
  const [declarant, spouse, firstDependant, secondDependant] = netByMember;
  return {
    netByMember,
    tax:
      roundToEuro(declarant * rate) +
      roundToEuro(spouse * rate) +
      roundToEuro((firstDependant + secondDependant) * rate),
  };
}

export type Annuities = {
  /** Annuities without a foreign tax credit: the only ones that bear social levies here. */
  domestic: number;
  total: number;
};

/** Rentes viagères à titre onéreux: the taxable part depends on the age at the first payment (RVTOT). */
export function taxableAnnuities(
  answers: HouseholdAnswers,
  { lifeAnnuities: rates }: TaxParameters,
): Annuities {
  const taxablePart = (boxes: typeof ANNUITY_BOXES | typeof ANNUITY_CREDIT_BOXES) =>
    sum(boxes.map((box, ageBracket) => roundToEuro(answers[box] * rates[ageBracket])));
  const domestic = taxablePart(ANNUITY_BOXES);
  return { domestic, total: domestic + taxablePart(ANNUITY_CREDIT_BOXES) };
}
