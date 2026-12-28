import { ANNUITY_BOXES, ANNUITY_CREDIT_BOXES } from "@/features/tax-engine/boxes";

import {
  DEPENDANT_BIRTH_YEARS,
  PAYMENT_ROWS,
  PENSION_ROWS,
  RETIREMENT_ROWS,
  WAGE_ROWS,
  rowCodes,
} from "./grid-rows";

// Boxes of the form, named after their code on the official return. A few have no official code: otherIncome,
// otherReductions, otherCredits, notTaxable2025.

export { ANNUITY_BOXES, ANNUITY_CREDIT_BOXES };
export const PENSION_END_BOXES = ["1HK", "1HL", "1HP", "1HQ"] as const;

// Losses and gifts carried forward: one box per year, oldest first
export const INVESTMENT_LOSS_BOXES = ["2AA", "2AL", "2AM", "2AN", "2AQ", "2AR"] as const;
export const LOAN_LOSS_BOXES = ["2TU", "2TV", "2TW", "2TX", "2TY"] as const;
export const LIFE_INSURANCE_LOSS_BOXES = ["2VQ", "2VR", "2VS", "2VT", "2VU"] as const;
export const DONATION_CARRY_BOXES = ["7XS", "7XT", "7XU", "7XW", "7XY"] as const;

export const SCHOOLING_BOXES = ["7EA", "7EB", "7EC", "7ED", "7EF", "7EG"] as const;
export const CHILDCARE_BOXES = ["7GA", "7GB", "7GC"] as const;
export const SHARED_CHILDCARE_BOXES = ["7GE", "7GF", "7GG"] as const;
export const UNION_DUES_BOXES = ["7AC", "7AE", "7AG"] as const;
export const OLD_LEASE_BOXES = ["7BK", "7BL", "7BM", "7BN", "7BO"] as const;
/** Agreements registered since 1 January 2026. */
export const NEW_LEASE_BOXES = ["7AK", "7AL", "7AM", "7AN", "7AO"] as const;

/** Optional: empty means not given. */
export const BIRTH_YEAR_BOXES = [
  "0DA",
  "0DB",
  ...DEPENDANT_BIRTH_YEARS.flatMap(([, , codes]) => codes),
] as const;

/** Numbers of people. */
export const INTEGER_BOXES = [
  "0CF",
  "0CG",
  "0CH",
  "0CI",
  "0CR",
  "0DJ",
  "0DN",
  "7DL",
  ...SCHOOLING_BOXES,
] as const;

const INCOME_AMOUNTS = [
  ...WAGE_ROWS.filter(([, , type]) => type !== "checkbox").flatMap(([row]) => rowCodes(row)),
  ...PENSION_ROWS.flatMap(([row]) => rowCodes(row)),
  ...ANNUITY_BOXES,
  ...ANNUITY_CREDIT_BOXES,
  "otherIncome",
] as const;
const INVESTMENT_AMOUNTS = [
  "2DC",
  "2FU",
  "2TR",
  "2TS",
  "2GO",
  "2TT",
  "2TQ",
  "2TZ",
  "2DH",
  "2CH",
  "2VV",
  "2WW",
  "2XX",
  "2YY",
  "2ZZ",
  "2VM",
  "2VN",
  "2VO",
  "2VP",
  "3VG",
  "2CK",
  "2CA",
  ...INVESTMENT_LOSS_BOXES,
  "2AB",
  "2DM",
  "2UU",
  ...LOAN_LOSS_BOXES,
  "2CG",
  "2BH",
  "2DF",
  "2DG",
  "2DI",
  ...LIFE_INSURANCE_LOSS_BOXES,
  "3VH",
] as const;
const DEDUCTIBLE_AMOUNTS = [
  "6DE",
  "6GI",
  "6GJ",
  "6EL",
  "6EM",
  "6GP",
  "6GU",
  "6DG",
  "6DD",
  ...RETIREMENT_ROWS.flatMap(([, codes]) => codes),
] as const;
const RENTAL_AND_EXCEPTIONAL_AMOUNTS = [
  "4BE",
  "4BK",
  "4EB",
  "4BA",
  "4BL",
  "4EA",
  "4BB",
  "4BC",
  "4BD",
  "0XX",
  "8TI",
] as const;
const REDUCTION_AND_CREDIT_AMOUNTS = [
  "7UD",
  "7VA",
  "7UQ",
  "7UF",
  "7VC",
  "7UH",
  ...DONATION_CARRY_BOXES,
  ...UNION_DUES_BOXES,
  "7DB",
  "7DR",
  "7CD",
  "7CE",
  ...CHILDCARE_BOXES,
  ...SHARED_CHILDCARE_BOXES,
  "7GZ",
  "7WN",
  "7WO",
  "7WM",
  "7WP",
  ...OLD_LEASE_BOXES,
  ...NEW_LEASE_BOXES,
  "7WL",
  "7WR",
  "otherReductions",
  "otherCredits",
] as const;
const OTHER_AMOUNTS = [
  "8UT",
  "8TF",
  "8TK",
  "8EA",
  ...PAYMENT_ROWS.flatMap(([, codes]) => codes),
] as const;

/** In euros. */
export const AMOUNT_BOXES = [
  ...INCOME_AMOUNTS,
  ...INVESTMENT_AMOUNTS,
  ...DEDUCTIBLE_AMOUNTS,
  ...RENTAL_AND_EXCEPTIONAL_AMOUNTS,
  ...REDUCTION_AND_CREDIT_AMOUNTS,
  ...OTHER_AMOUNTS,
] as const;

export const NUMERIC_BOXES = [...INTEGER_BOXES, ...AMOUNT_BOXES] as const;

export const CHECKBOXES = [
  "0BT",
  "0AL",
  "0AN",
  "0AP",
  "0AF",
  "0AW",
  "0AS",
  "0AG",
  ...rowCodes("increasedBonusCap"),
  "notTaxable2025",
  ...PENSION_END_BOXES,
  "2OP",
  "4BN",
  "6QR",
  "6QW",
  "7DQ",
  "7DG",
] as const;

/** Boxes read as a number. */
export type NumberCode = (typeof NUMERIC_BOXES)[number] | (typeof BIRTH_YEAR_BOXES)[number];
export type CheckboxCode = (typeof CHECKBOXES)[number];
/** Everything the form asks: a box missing from the lists above does not compile where it is used. */
export type AnswerCode = NumberCode | CheckboxCode | "familyStatus" | "residence";

/** `includes` for a code that may not be one of the list. */
export const isOneOf = <Code extends string>(codes: readonly Code[], code: string): code is Code =>
  codes.some((listed) => listed === code);

/** False for our own boxes (`otherIncome`…), which the official form does not have. */
export const isOfficialCode = (code: string) => /^\d[A-Z][A-Z0-9]$/.test(code);
