import { formatEuros } from "@/lib/format";

export const describeDifference = (difference: number) =>
  `${formatEuros(Math.abs(difference))} d’impôt en ${difference < 0 ? "moins" : "plus"}`;
