import { type HouseholdAnswers } from "@/features/tax-engine/answers";
import { roundToEuro } from "@/features/tax-engine/rounding";

/** 7WN paid this year, 7WO total decided by the court, 7WM capital that replaces an annuity. */
type Payments = { paid: number; decided: number; capital: number; cap: number };

function baseFromPayments({ paid, decided, cap }: Payments) {
  if (paid === decided) return Math.min(cap, paid);
  if (paid > decided) return 0;
  return decided <= cap ? paid : (cap * paid) / decided;
}

function baseFromCapital({ paid, decided, capital, cap }: Payments) {
  if (paid > capital) return 0;
  if (decided <= cap) return paid;
  return paid === capital
    ? (cap * capital) / decided
    : cap * (capital / decided) * (paid / capital);
}

/** Base of the reduction for a prestation compensatoire: payments of the year, in proportion when the total is above the cap (BPRESCOMP). */
export function compensatoryAllowanceBase(answers: HouseholdAnswers, cap: number) {
  const { "7WP": carriedOver, "7WN": paid, "7WO": decided, "7WM": capital } = answers;
  if (carriedOver > 0) return carriedOver;
  const payments = { paid, decided, capital, cap };
  return roundToEuro(capital > 0 ? baseFromCapital(payments) : baseFromPayments(payments));
}
