/** A headcount shown followed by "+": 158 becomes 150, 12 becomes 10. Below 10, 0: not worth showing. */
export function roundDownForDisplay(count: number): number {
  const step = count < 50 ? 10 : 50;
  return Math.floor(count / step) * step;
}
