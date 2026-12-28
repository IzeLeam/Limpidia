import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";

// The page explains the current rules and compares them with the previous ones. Set by hand, not taken from the
// engine: its text describes these two years, and has to be read again before the next season.
export const CURRENT_YEAR = 2027;
export const PREVIOUS_YEAR = 2026;

export const CURRENT_RULES = TAX_PARAMETERS[CURRENT_YEAR];
export const PREVIOUS_RULES = TAX_PARAMETERS[PREVIOUS_YEAR];
