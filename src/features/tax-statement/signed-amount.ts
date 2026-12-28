import { formatEuros } from "@/lib/format";

export const formatIncrease = (amount: number) => `+ ${formatEuros(amount)}`;
export const formatDecrease = (amount: number) => `− ${formatEuros(amount)}`;

/** A difference between two amounts, "=" when it rounds to nothing. */
export function formatDifference(difference: number) {
  if (Math.round(difference) === 0) return "=";
  return difference > 0 ? formatIncrease(difference) : formatDecrease(-difference);
}
