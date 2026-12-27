import type { ChangeEvent } from "react";

import { caretPosition, groupDigits, stripAmount } from "@/features/guide/amount-text";
import { emptyIfZero } from "@/features/tax-form/answers";

/** Groups the thousands as they are typed. Takes and gives the amount without the separators. */
export function AmountInput({
  id,
  value,
  isInvalid,
  describedBy,
  onChange,
}: {
  id: string;
  value: string;
  isInvalid: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
}) {
  const handleChange = ({ target: input }: ChangeEvent<HTMLInputElement>) => {
    const caret = input.selectionStart ?? input.value.length;
    const charactersAfterCaret = stripAmount(input.value.slice(caret)).length;
    const amount = stripAmount(input.value);
    // Written before React, which leaves a field alone when its value is already right: the caret stays where it is put
    input.value = groupDigits(amount);
    const position = caretPosition(input.value, charactersAfterCaret);
    input.setSelectionRange(position, position);
    onChange(amount);
  };

  return (
    <input
      id={id}
      inputMode="decimal"
      maxLength={14}
      className="w-full min-w-0 flex-1 rounded-[2px] bg-transparent pt-[0.12em] pb-[0.14em] pl-[0.1em] text-right numeral leading-[1.1] font-medium tracking-[-0.015em] text-foreground outline-none"
      value={groupDigits(stripAmount(value))}
      aria-invalid={isInvalid}
      aria-describedby={describedBy}
      onFocus={(event) => event.target.select()}
      onBlur={() => {
        if (emptyIfZero(value) !== value) onChange("");
      }}
      onChange={handleChange}
    />
  );
}
