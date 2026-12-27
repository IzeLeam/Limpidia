const GROUP_SEPARATOR = "\u202f";

/** Keeps the digits and the decimal separator. */
export const stripAmount = (text: string) => text.replace(/[^\d,.]/g, "");

/** "35000" reads "35 000". Decimals are left alone. */
export const groupDigits = (amount: string) =>
  amount.replace(/^\d+/, (integerPart) => integerPart.replace(/\B(?=(\d{3})+$)/g, GROUP_SEPARATOR));

/**
 * Where to put the caret in a grouped amount so that `charactersAfter` digits or decimal separators stay on its right.
 * It goes before a group separator rather than after, so that Backspace always removes a digit.
 */
export function caretPosition(groupedAmount: string, charactersAfter: number) {
  let position = groupedAmount.length;
  let remaining = charactersAfter;
  while (remaining > 0 && position > 0) {
    position--;
    if (groupedAmount[position] !== GROUP_SEPARATOR) remaining--;
  }
  return groupedAmount[position - 1] === GROUP_SEPARATOR ? position - 1 : position;
}
