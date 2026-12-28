import { getTaxParameters, TAX_YEARS } from "@/features/tax-engine/tax-years";

/** The last year voted into law: the demonstrations never show provisional parameters. */
export const DEMO_TAX_YEAR =
  TAX_YEARS.find((taxYear) => !getTaxParameters(taxYear).provisional) ?? TAX_YEARS[0];
