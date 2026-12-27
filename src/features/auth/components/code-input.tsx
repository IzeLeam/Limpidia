"use client";
import { useState } from "react";

// One-time code field shown as boxes. It is a single real input laid over the boxes,
// so typing, Backspace, paste and the OS code suggestion (autocomplete="one-time-code",
// iOS/macOS read it from Mail and Messages) all behave natively. Submits the form
// once every digit is in.
export function CodeInput({
  length = 6,
  name = "code",
  disabled,
}: {
  length?: number;
  name?: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);

  // keep the caret at the end: boxes fill left to right, Backspace empties the last one
  const caretToEnd = (el: HTMLInputElement) =>
    el.setSelectionRange(el.value.length, el.value.length);

  return (
    <div className="relative">
      <div className="flex justify-between gap-2" aria-hidden>
        {Array.from({ length }, (_, i) => {
          const current = focused && i === Math.min(value.length, length - 1);
          return (
            <div
              key={i}
              className={`flex h-14 flex-1 items-center justify-center rounded-[3px] border bg-(--field) numeral text-[28px] transition-colors ${
                current ? "border-foreground" : "border-(--field-border)"
              }`}
            >
              {value[i] ?? (current && <span className="h-6 w-px animate-pulse bg-(--accent)" />)}
            </div>
          );
        })}
      </div>
      <input
        name={name}
        aria-label="Code de vérification"
        value={value}
        onChange={(e) => {
          // digits only; a pasted "123 456" or "123-456" still works
          const digits = e.target.value.replace(/\D/g, "").slice(0, length);
          setValue(digits);
          if (digits.length === length) {
            // React hasn't re-rendered yet: clean the DOM value too, or `pattern` blocks the submit
            e.target.value = digits;
            e.target.form?.requestSubmit();
          }
        }}
        onFocus={(e) => {
          setFocused(true);
          caretToEnd(e.currentTarget);
        }}
        onBlur={() => setFocused(false)}
        onSelect={(e) => caretToEnd(e.currentTarget)}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern={`[0-9]{${length}}`}
        required
        autoFocus
        disabled={disabled}
        spellCheck={false}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed"
      />
    </div>
  );
}
