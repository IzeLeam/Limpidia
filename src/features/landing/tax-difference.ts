import { formatEuros } from "@/lib/format";

/** Less tax reads green, more tax reads red. */
export const differenceColor = (difference: number) =>
  difference < 0 ? "text-favorable" : "text-danger";

export const describeDifference = (difference: number) =>
  `${formatEuros(Math.abs(difference))} d’impôt en ${difference < 0 ? "moins" : "plus"}`;
