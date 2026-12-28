import { Select } from "@/components/ui/input";
import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";

import { CHANGED_CONTROL, COMPACT_CONTROL } from "./box-input";
import { Field } from "./field";

export function SelectField({
  code,
  label,
  options,
}: {
  code: string;
  label: string;
  /** Text of each choice, by value. */
  options: Record<string, string>;
}) {
  const { value, setValue, isChanged } = useBox(code);
  return (
    <Field code={code} label={label}>
      <Select
        id={code}
        name={code}
        value={String(value)}
        onChange={(event) => setValue(event.target.value)}
        className={cn(
          COMPACT_CONTROL,
          "bg-size-[12px] bg-position-[right_12px_center] pr-[34px]",
          isChanged && CHANGED_CONTROL,
        )}
      >
        {Object.entries(options).map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </Select>
    </Field>
  );
}
