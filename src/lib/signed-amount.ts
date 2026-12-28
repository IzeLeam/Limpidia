import { formatEuros } from "./format";

export const formatIncrease = (amount: number) => `+ ${formatEuros(amount)}`;
export const formatDecrease = (amount: number) => `− ${formatEuros(amount)}`;

/** A difference between two amounts, "=" when it rounds to nothing. */
export function formatDifference(difference: number) {
  if (Math.round(difference) === 0) return "=";
  return difference > 0 ? formatIncrease(difference) : formatDecrease(-difference);
}

/** Paying less is good news, paying more is not. */
export function differenceColor(difference: number | null) {
  if (!difference) return undefined;
  return difference < 0 ? "text-favorable" : "text-danger";
}
