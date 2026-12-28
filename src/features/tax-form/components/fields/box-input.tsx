import { Input } from "@/components/ui/input";
import { emptyIfZero } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";

import { errorId } from "./messages";

/** Shared by the inputs and selects of the form, denser than elsewhere on the site. */
export const COMPACT_CONTROL = "h-10 px-3 hover:border-muted";
/** A scenario's answer that differs from the tax file, whatever state the control is in. */
export const CHANGED_CONTROL =
  "border-copper bg-accent-wash hover:border-copper focus:border-copper disabled:bg-accent-wash aria-invalid:border-copper";

export type InputKind = "amount" | "count" | "year";

const KIND_PROPS = {
  amount: { inputMode: "decimal", maxLength: 32 },
  count: { inputMode: "numeric", maxLength: 32 },
  year: { inputMode: "numeric", maxLength: 4, placeholder: "aaaa" },
} as const;

/** The input of a numeric box. Its id and name are the code of the box. */
export function BoxInput({
  code,
  kind,
  label,
  className,
}: {
  code: AnswerCode;
  kind: InputKind;
  /** Only when no `<label>` names it. */
  label?: string;
  className?: string;
}) {
  const { value, setValue, isDisabled, isChanged, error } = useBox(code);

  // A zero is an empty box
  function clearZero(typed: string) {
    if (emptyIfZero(typed) !== typed) setValue("");
  }

  return (
    <Input
      {...KIND_PROPS[kind]}
      id={code}
      name={code}
      autoComplete="off"
      value={String(value ?? "")}
      onFocus={(event) => event.target.select()}
      onBlur={(event) => clearZero(event.target.value)}
      onChange={(event) => setValue(event.target.value)}
      disabled={isDisabled}
      aria-label={label}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId(code) : undefined}
      className={cn(
        COMPACT_CONTROL,
        "lining-nums tabular-nums disabled:cursor-not-allowed disabled:border-dashed disabled:bg-transparent disabled:text-muted",
        isChanged && CHANGED_CONTROL,
        className,
      )}
    />
  );
}

export function EuroInput({ code }: { code: AnswerCode }) {
  return (
    <div className="relative">
      <BoxInput code={code} kind="amount" className="pr-8 text-right" />
      <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted">
        €
      </span>
    </div>
  );
}
