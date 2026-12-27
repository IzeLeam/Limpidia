import { offsetInOrder, sum } from "@/features/tax-engine/allocation";
import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { type RentalSchemeBox } from "@/features/tax-engine/boxes";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { compensatoryAllowanceBase } from "./compensatory-allowance";
import { donationReductions } from "./donations";

// Tax reductions (réductions d'impôt): each within the tax left by the previous ones, never refunded
// (code M: RREPA, RLOCANAH… RDONS, CRDIE).

/** In the order of the code M: the first ones are used first. */
export type ReductionAmounts = {
  donations75: number;
  chambord: number;
  rentalScheme: number;
  compensatoryAllowance: number;
  nursingHome: number;
  survivorAnnuity: number;
  schooling: number;
  donations66: number;
  /** Credit equal to the French tax on foreign income. The key is read by the statement. */
  revenusEtrangers: number;
  others: number;
};

export type Reductions = {
  /** Really used, one by one. */
  breakdown: ReductionAmounts;
  /** Total before the limit of the tax. */
  computed: number;
  total: number;
  taxAfterReductions: number;
  /** Before the limit of the tax. */
  foreignIncomeCredit: number;
  donationsCarriedForward: number;
};

type ReductionsInput = {
  answers: HouseholdAnswers;
  taxAfterDiscount: number;
  netGlobalIncome: number;
  foreignIncomeCredit: number;
  parameters: TaxParameters;
};

/** Loc'Avantages: rents × rate of each box, a single rounding (RLOCANA). */
function rentalScheme(answers: HouseholdAnswers, rates: Record<RentalSchemeBox, number>) {
  const boxes = Object.keys(rates) as RentalSchemeBox[];
  return roundToEuro(sum(boxes.map((box) => answers[box] * rates[box])));
}

/** Survivor annuity (rente-survie) and disability savings contracts: the cap grows with the children. */
function survivorAnnuity(
  answers: HouseholdAnswers,
  rules: TaxParameters["reductions"]["survivorAnnuity"],
) {
  const cap =
    rules.cap +
    rules.increase * (answers["0CF"] + answers["0DJ"] + answers["0DN"]) +
    rules.sharedCustodyIncrease * answers["0CH"];
  return roundToEuro(Math.min(answers["7GZ"], cap) * rules.rate);
}

/** Children at school: half the amount in shared custody. */
function schooling(answers: HouseholdAnswers, rules: TaxParameters["reductions"]["schooling"]) {
  return roundToEuro(
    answers["7EA"] * rules.middleSchool +
      answers["7EC"] * rules.highSchool +
      answers["7EF"] * rules.higherEducation +
      (answers["7EB"] * rules.middleSchool +
        answers["7ED"] * rules.highSchool +
        answers["7EG"] * rules.higherEducation) /
        2,
  );
}

export function computeReductions({
  answers,
  taxAfterDiscount,
  netGlobalIncome,
  foreignIncomeCredit,
  parameters,
}: ReductionsInput): Reductions {
  const { compensatoryAllowance, nursingHome, ...rules } = parameters.reductions;
  const donations = donationReductions(answers, netGlobalIncome, parameters);
  const amounts: ReductionAmounts = {
    donations75: donations.at75,
    chambord: donations.chambord,
    rentalScheme: rentalScheme(answers, rules.rentalScheme),
    compensatoryAllowance: roundToEuro(
      compensatoryAllowanceBase(answers, compensatoryAllowance.cap) * compensatoryAllowance.rate,
    ),
    nursingHome: roundToEuro(
      (Math.min(answers["7CD"], nursingHome.cap) + Math.min(answers["7CE"], nursingHome.cap)) *
        nursingHome.rate,
    ),
    survivorAnnuity: survivorAnnuity(answers, rules.survivorAnnuity),
    schooling: schooling(answers, rules.schooling),
    donations66: donations.at66,
    revenusEtrangers: foreignIncomeCredit,
    others: answers.otherReductions,
  };
  const { used, remaining } = offsetInOrder(taxAfterDiscount, amounts);
  return {
    breakdown: used,
    computed: sum(Object.values(amounts)),
    total: taxAfterDiscount - remaining,
    taxAfterReductions: remaining,
    foreignIncomeCredit,
    donationsCarriedForward: donations.carriedForward,
  };
}
