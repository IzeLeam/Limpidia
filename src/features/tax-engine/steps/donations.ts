import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

export type Donations = {
  /** Reductions at 75 %, for Chambord (from 2027) and at 66 %. */
  at75: number;
  chambord: number;
  at66: number;
  /** What the income cap leaves out, usable for five years. */
  carriedForward: number;
};

type BasesAt75 = { aid: number; chambord: number; excess: number };

/** Box 7UQ changed meaning: donations made at the end of 2025, then donations for the castle of Chambord. */
function basesAt75(answers: HouseholdAnswers, rules: TaxParameters["donations75"]): BasesAt75 {
  const aid = answers["7UD"] + answers["7VA"];
  const box7UQ = answers["7UQ"];
  const base =
    rules.chambord === undefined
      ? {
          aid: Math.min(
            rules.yearEndCap,
            Math.min(aid, rules.cap) + Math.min(box7UQ, rules.yearEndCap),
          ),
          chambord: 0,
        }
      : { aid: Math.min(aid, rules.cap), chambord: Math.min(box7UQ, rules.chambord) };
  return { ...base, excess: aid + box7UQ - base.aid - base.chambord };
}

/** Donations at 75 % (BAALIM), whose excess joins those at 66 % (EXCEDANTA…, REVDON, BONS). */
export function donationReductions(
  answers: HouseholdAnswers,
  netGlobalIncome: number,
  { donations75, reductions: { publicInterestDonations: rules } }: TaxParameters,
): Donations {
  const bases = basesAt75(answers, donations75);
  const thisYear =
    answers["7UF"] +
    Math.min(answers["7UH"], rules.politicalPartyCap) +
    answers["7VC"] +
    bases.excess;
  // Carried over from the last five years, used before this year's donations
  const oldest = answers["7XS"];
  const pastYears = oldest + answers["7XT"] + answers["7XU"] + answers["7XW"] + answers["7XY"];

  const incomeCap = netGlobalIncome * rules.incomeShareCap;
  const roundedCap = roundToEuro(incomeCap);
  const base66 = roundToEuro(Math.min(pastYears + thisYear, incomeCap));
  return {
    at75: roundToEuro(bases.aid * donations75.rate),
    chambord: roundToEuro(bases.chambord * donations75.rate),
    at66: roundToEuro(base66 * rules.rate),
    // What is left of the oldest donations (7XS) is lost (REPDON)
    carriedForward: Math.max(
      0,
      Math.min(oldest, roundedCap) + pastYears - oldest + thisYear - roundedCap,
    ),
  };
}
