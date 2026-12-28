import { type TaxResult } from "@/features/tax-engine/compute-tax";

/** Income tax and social levies: what two situations are compared on. */
export const totalDue = (result: TaxResult) => result.netTax + result.socialLevies;
