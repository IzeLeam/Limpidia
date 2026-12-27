import { TAX_PARAMETERS, type TaxParameters } from "./parameters";

const parametersByYear: Partial<Record<string, TaxParameters>> = TAX_PARAMETERS;

/** Newest first. A tax file always belongs to the first one, the current season. */
export const TAX_YEARS = Object.keys(TAX_PARAMETERS).sort().reverse();

export function getTaxParameters(taxYear: string): TaxParameters {
  const parameters = parametersByYear[taxYear];
  if (!parameters) throw new Error(`Unknown tax year: ${taxYear}`);
  return parameters;
}
