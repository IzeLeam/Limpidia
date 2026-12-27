// Boxes of the French income tax return, by their official codes (1AJ, 7UF…), as in the official simulator.

/** What changes in the codes from one member to the next: the columns of the official form. */
const MEMBER_LETTERS = [
  { column: "A", special: "G", tips: "B" }, // first declarant
  { column: "B", special: "H", tips: "C" }, // second declarant
  { column: "C", special: "I", tips: "D" }, // first dependant
  { column: "D", special: "J", tips: "E" }, // second dependant
] as const;

/** Wage and pension boxes of a member: 0 and 1 are the declarants, 2 and 3 the first two dependants. */
export function memberBoxes(member: number) {
  const { column, special, tips } = MEMBER_LETTERS[member];
  return {
    wages: `1${column}J`,
    householdEmployers: `1${column}A`,
    childminders: `1${special}A`,
    overtime: `1${special}H`,
    tips: `1P${tips}`,
    valueSharingBonus: `1${column}D`,
    increasedBonusCap: `1${column}V`,
    authorRights: `1${special}F`,
    unemployment: `1${column}P`,
    actualExpenses: `1${column}K`,
    foreignWagesWithCredit: `1${column}F`,
    foreignWages: `1${column}G`,
    pensions: `1${column}S`,
    lumpSumPensions: `1${column}T`,
    retirementPlan: `1${column}I`,
    disability: `1${column}Z`,
    alimony: `1${column}O`,
    foreignPensionsWithCredit: `1${column}L`,
    foreignPensions: `1${column}M`,
  } as const;
}
export type MemberBoxes = ReturnType<typeof memberBoxes>;

type AgeBracket = "A" | "B" | "C" | "D";
/** Rentes viagères à titre onéreux: one box per age bracket at the first payment, not per member. */
export const ANNUITY_BOXES: `1${AgeBracket}W`[] = ["1AW", "1BW", "1CW", "1DW"];
/** Same annuities, foreign, with a credit equal to the French tax. */
export const ANNUITY_CREDIT_BOXES: `1${AgeBracket}R`[] = ["1AR", "1BR", "1CR", "1DR"];

const HOUSEHOLD_BOXES = ["0DA", "0DB", "0CF", "0CG", "0CH", "0CI", "0CR", "0DJ", "0DN"] as const;

// prettier-ignore
const INVESTMENT_BOXES = [
  "2DH", "2CH", "2VV", "2WW", "2XX", "2YY", "2ZZ", "2VM", "2VN", "2VO", "2VP", // life insurance
  "2DC", "2FU", "2TS", "2GO", "2TR", "2TT", "2TQ", "2TZ", "2DM", // dividends, interest, other income
  "2CA", "2AA", "2AL", "2AM", "2AN", "2AQ", "2AR", // expenses and past losses
  "2AB", "2CK", "2BH", "2CG", "2DF", "2DG", "2DI", // credits and levies already withheld
  "3VG", // capital gains
] as const;

const RENTAL_BOXES = ["4BE", "4BK", "4EB", "4BA", "4BL", "4EA", "4BB", "4BC", "4BD"] as const;

// prettier-ignore
const DEDUCTION_BOXES = [
  "6DE", "6GI", "6GJ", "6EL", "6EM", "6GP", "6GU", "6DG", "6DD",
  "6RS", "6RT", "6RU", "6NS", "6NT", "6NU", "6PS", "6PT", "6PU",
  "6OS", "6OT", "6OU", "6QS", "6QT", "6QU",
] as const;

/** Rents let under a Loc'Avantages agreement: one box per rate. */
// prettier-ignore
const RENTAL_SCHEME_BOXES = [
  "7BK", "7BL", "7BM", "7BN", "7BO", "7AK", "7AL", "7AM", "7AN", "7AO",
] as const;
export type RentalSchemeBox = (typeof RENTAL_SCHEME_BOXES)[number];

// prettier-ignore
const REDUCTION_AND_CREDIT_BOXES = [
  "7UD", "7VA", "7UQ", "7UF", "7VC", "7UH", "7XS", "7XT", "7XU", "7XW", "7XY", // donations
  "7AC", "7AE", "7AG", // union dues
  "7DB", "7DR", "7DL", // help at home
  "7CD", "7CE", // nursing home
  "7GA", "7GB", "7GC", "7GE", "7GF", "7GG", // childcare
  "7EA", "7EB", "7EC", "7ED", "7EF", "7EG", // schooling
  "7GZ", "7WN", "7WO", "7WM", "7WP", // survivor annuity, compensatory allowance
  "7WL", "7WR", // work required by a risk prevention plan
  ...RENTAL_SCHEME_BOXES,
] as const;

// prettier-ignore
const PAYMENT_BOXES = [
  "8HV", "8IV", "8HW", "8IW", "8HX", "8IX", "8HY", "8IY", "8HZ", "8IZ", "8EA", "8TF",
] as const;

/** Amounts and counts, apart from the member boxes. The three last names have no official box. */
export const AMOUNT_BOXES = [
  ...HOUSEHOLD_BOXES,
  ...ANNUITY_BOXES,
  ...ANNUITY_CREDIT_BOXES,
  ...INVESTMENT_BOXES,
  ...RENTAL_BOXES,
  "0XX",
  "8TI",
  ...DEDUCTION_BOXES,
  ...REDUCTION_AND_CREDIT_BOXES,
  ...PAYMENT_BOXES,
  "otherIncome",
  "otherReductions",
  "otherCredits",
] as const;

/**
 * Tick boxes, apart from the member boxes. `notTaxable2025` has no official box: a pensioner whose 2025 tax
 * was too small to be collected (LF 2027 art. 7, II).
 */
// prettier-ignore
export const TICK_BOXES = [
  "0BT", "0AL", "0AN", "0AP", "0AF", "0AW", "0AS", "0AG",
  "2OP", "6QR", "6QW", "7DQ", "7DG", "notTaxable2025",
] as const;
