import { type TaxParameters } from "@/features/tax-engine/parameters";

import { DEDUCTION_EXPLANATIONS } from "./explanations/deductions";
import { type Explanation, type ExplanationSection } from "./explanations/explanation";
import { HOUSEHOLD_EXPLANATIONS } from "./explanations/household";
import { INVESTMENT_EXPLANATIONS } from "./explanations/investments";
import { MISCELLANEOUS_EXPLANATIONS } from "./explanations/miscellaneous";
import { PENSION_EXPLANATIONS } from "./explanations/pensions";
import { REDUCTION_AND_CREDIT_EXPLANATIONS } from "./explanations/reductions-and-credits";
import { RENTAL_EXPLANATIONS } from "./explanations/rental-income";
import { WAGE_EXPLANATIONS } from "./explanations/wages";

const EXPLANATIONS: ExplanationSection = {
  ...HOUSEHOLD_EXPLANATIONS,
  ...WAGE_EXPLANATIONS,
  ...PENSION_EXPLANATIONS,
  ...INVESTMENT_EXPLANATIONS,
  ...RENTAL_EXPLANATIONS,
  ...DEDUCTION_EXPLANATIONS,
  ...REDUCTION_AND_CREDIT_EXPLANATIONS,
  ...MISCELLANEOUS_EXPLANATIONS,
};

/** By box code. A row of a grid is explained once, under the code of its first box. */
export const explanations = (parameters: TaxParameters): Record<string, Explanation> =>
  Object.fromEntries(
    Object.entries(EXPLANATIONS).map(([code, explanation]) => [
      code,
      typeof explanation === "function" ? explanation(parameters) : explanation,
    ]),
  );
