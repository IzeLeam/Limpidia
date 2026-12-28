import { blankAnswers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";

import { DEMO_TAX_YEAR } from "./demo-tax-year";

export type Household = { isCouple: boolean; childCount: number; wages: number };

export const INITIAL_HOUSEHOLD: Household = { isCouple: false, childCount: 0, wages: 42000 };
export const MAX_CHILDREN = 9;
/** The minimum wage over a year, net taxable (about 17,700 € in 2025), rounded to the thousand. */
export const MIN_WAGES = 18000;
export const MAX_WAGES = 150000;
export const WAGE_STEP = 1000;

export const VARIANTS = {
  donation: {
    label: "un don de 500 € à une association",
    boxes: (): PartialAnswers => ({ "7UF": "500" }),
  },
  child: {
    label: "un enfant de plus",
    boxes: ({ childCount }: Household): PartialAnswers => ({ "0CF": String(childCount + 1) }),
  },
  homeHelp: {
    label: "2 000 € d’aide à domicile",
    boxes: (): PartialAnswers => ({ "7DB": "2000" }),
  },
};
export type VariantId = keyof typeof VARIANTS;
export const VARIANT_IDS = Object.keys(VARIANTS) as VariantId[];

/**
 * The engine of the tax file, on wages alone; nothing is sent.
 * A couple's wages are split equally between the two of them.
 */
export function calculateTax(household: Household, variant: VariantId | null = null) {
  const { isCouple, childCount, wages } = household;
  return validateAnswers({
    ...blankAnswers(),
    taxYear: DEMO_TAX_YEAR,
    familyStatus: isCouple ? "M" : "C",
    "0CF": String(childCount),
    "1AJ": String(isCouple ? Math.ceil(wages / 2) : wages),
    "1BJ": String(isCouple ? Math.floor(wages / 2) : 0),
    ...(variant && VARIANTS[variant].boxes(household)),
  }).result;
}
