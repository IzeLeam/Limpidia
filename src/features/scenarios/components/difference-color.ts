/** Paying less is good news, paying more is not. */
export function differenceColor(difference: number | null) {
  if (!difference) return undefined;
  return difference < 0 ? "text-favorable" : "text-danger";
}
