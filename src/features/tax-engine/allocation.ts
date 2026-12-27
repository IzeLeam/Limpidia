import { roundToEuro } from "./rounding";

export const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0);

function mapAmounts<Name extends string>(
  amounts: Record<Name, number>,
  transform: (amount: number, index: number) => number,
): Record<Name, number> {
  const entries = Object.entries<number>(amounts);
  return Object.fromEntries(
    entries.map(([name, amount], index) => [name, transform(amount, index)]),
  ) as Record<Name, number>;
}

/**
 * Spreads an allowance over someone's incomes, in proportion to their amounts, and returns what is left of each.
 * The last income gets the remainder so that the parts add up exactly: the order of the incomes matters
 * (code M: ABTS1AJ…, APR1AS…, variables VARTMP1 and VARTMP2).
 */
export function deductProRata<Name extends string>(
  allowance: number,
  incomes: Record<Name, number>,
): Record<Name, number> {
  const amounts = Object.values<number>(incomes);
  const total = sum(amounts);
  let allocated = 0;
  return mapAmounts(incomes, (income, index) => {
    const isLast = index > 0 && sum(amounts.slice(index + 1)) <= 0;
    let part = isLast ? Math.max(0, allowance - allocated) : 0;
    if (!isLast && income > 0) part = roundToEuro((allowance * income) / total);
    allocated += part;
    return income - part;
  });
}

/** Sets amounts off against what is available, one after the other: the first ones are served first. */
export function offsetInOrder<Name extends string>(
  available: number,
  amounts: Record<Name, number>,
): { used: Record<Name, number>; remaining: number } {
  let remaining = available;
  const used = mapAmounts(amounts, (amount) => {
    const part = Math.min(amount, remaining);
    remaining -= part;
    return part;
  });
  return { used, remaining };
}
