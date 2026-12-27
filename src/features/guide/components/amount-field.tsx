import { FormError } from "@/components/ui/form-field";
import { RangeSlider } from "@/components/ui/range-slider";
import { type Field } from "@/features/guide/questions/question";
import { emptyIfZero, parseAmount } from "@/features/tax-form/answers";
import { cn } from "@/lib/cn";

import { AmountInput } from "./amount-input";
import { FieldName } from "./field-name";

const SLIDER_MAX = 120_000;
const SLIDER_STEP = 500;

const FONT_SIZES = { normal: "text-[2rem]", large: "text-[clamp(2.75rem,5vw,3.75rem)]" };

/** A large amount on a copper line. With a slider, the line is the slider's rail. */
export function AmountField({
  field,
  value,
  error,
  size,
  hasSlider = false,
  onChange,
}: {
  field: Field;
  value: string;
  error?: string;
  size: keyof typeof FONT_SIZES;
  hasSlider?: boolean;
  onChange: (value: string) => void;
}) {
  const id = `g-${field.code}`;
  const errorId = `${id}-error`;
  const lineColor = error ? "border-danger" : "border-copper";
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] leading-[1.35] text-muted">
        <FieldName field={field} />
      </label>
      <div
        className={cn(
          "relative mt-2.5 flex items-baseline gap-2.5 border-b-2 transition-[background-color] duration-150 has-[input[inputmode]:focus-visible]:rounded-[2px] has-[input[inputmode]:focus-visible]:outline-2 has-[input[inputmode]:focus-visible]:outline-offset-4 has-[input[inputmode]:focus-visible]:outline-sage",
          FONT_SIZES[size],
          hasSlider ? "border-transparent" : [lineColor, "focus-within:bg-accent-wash"],
        )}
      >
        <AmountInput
          id={id}
          value={value}
          isInvalid={Boolean(error)}
          describedBy={error ? errorId : undefined}
          onChange={onChange}
        />
        <span className="pr-[0.1em] numeral text-muted" aria-hidden>
          €
        </span>
        {hasSlider && (
          <RangeSlider
            value={parseAmount(value) || 0}
            max={SLIDER_MAX}
            step={SLIDER_STEP}
            label={`${field.label}, au curseur`}
            onChange={(amount) => onChange(emptyIfZero(String(amount)))}
          />
        )}
      </div>
      <FormError id={errorId} className="mt-2 leading-normal">
        {error}
      </FormError>
    </div>
  );
}
