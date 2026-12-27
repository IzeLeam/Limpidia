import { type Residence } from "@/features/tax-engine/answers";
import { type TaxParameters } from "@/features/tax-engine/parameters";
import { roundToEuro } from "@/features/tax-engine/rounding";

import { type Household } from "./household";

/** Reduction for the overseas departments, after the family quotient cap (code M: ABADON1, IDOM11). */
export function overseasReduction(
  grossTax: number,
  residence: Residence,
  { overseas }: TaxParameters,
) {
  const rules = overseas[residence];
  return rules ? roundToEuro(Math.min(grossTax * rules.rate, rules.cap)) : 0;
}

/** Décote: it fades out as the tax grows, without any explicit threshold (code M: DEC11). */
export function lowIncomeDiscount(
  tax: number,
  { couple }: Household,
  { lowIncomeDiscount: rules }: TaxParameters,
) {
  const flatAmount = couple ? rules.couple : rules.single;
  return Math.min(tax, Math.max(0, roundToEuro(flatAmount - rules.rate * tax)));
}
