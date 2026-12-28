"use client";
import { type ChangeEvent, useState } from "react";

import { cn } from "@/lib/cn";

const CODE_LENGTH = 6;

/**
 * One-time code field shown as boxes. It is a single real input laid over the boxes, so typing, Backspace, paste and
 * the code suggested by the system (autocomplete="one-time-code", read from Mail and Messages on iOS and macOS) all
 * behave natively. Submits the form once every digit is in.
 */
export function CodeInput({ disabled }: { disabled?: boolean }) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const activeBox = focused ? Math.min(value.length, CODE_LENGTH - 1) : -1;

  function onChange({ target }: ChangeEvent<HTMLInputElement>) {
    // digits only; a pasted "123 456" or "123-456" still works
    const digits = target.value.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setValue(digits);
    if (digits.length < CODE_LENGTH) return;
    // React hasn't re-rendered yet: clean the DOM value too, or `pattern` blocks the submit
    target.value = digits;
    target.form?.requestSubmit();
  }

  return (
    <div className="relative">
      <div className="flex justify-between gap-2" aria-hidden>
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <CodeBox key={index} digit={value[index]} active={index === activeBox} />
        ))}
      </div>
      <input
        name="code"
        aria-label="Code de vérification"
        value={value}
        onChange={onChange}
        onFocus={(event) => {
          setFocused(true);
          moveCaretToEnd(event.currentTarget);
        }}
        onBlur={() => setFocused(false)}
        onSelect={(event) => moveCaretToEnd(event.currentTarget)}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern={`[0-9]{${CODE_LENGTH}}`}
        required
        autoFocus
        disabled={disabled}
        spellCheck={false}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
      />
    </div>
  );
}

function CodeBox({ digit, active }: { digit?: string; active: boolean }) {
  return (
    <div
      className={cn(
        "flex h-14 flex-1 items-center justify-center rounded-[3px] border bg-field numeral text-[28px] transition-colors",
        active ? "border-foreground" : "border-field-border",
      )}
    >
      {digit ?? (active && <span className="h-6 w-px animate-pulse bg-copper" />)}
    </div>
  );
}

// Boxes fill left to right, and Backspace empties the last one
const moveCaretToEnd = (input: HTMLInputElement) =>
  input.setSelectionRange(input.value.length, input.value.length);
