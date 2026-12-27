import { FormError } from "@/components/ui/form-field";
import { Stepper } from "@/components/ui/stepper";
import { type Field } from "@/features/guide/questions/question";
import { emptyIfZero, parseAmount } from "@/features/tax-form/answers";

import { FieldName } from "./field-name";

const MAX_COUNT = 9;

export function CountField({
  field,
  value,
  error,
  onChange,
}: {
  field: Field;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-b border-line py-3.5">
      <span className="font-serif text-[1.25rem]">
        <FieldName field={field} />
      </span>
      <Stepper
        value={parseAmount(value) || 0}
        max={MAX_COUNT}
        name={field.label}
        decrementLabel={`En retirer : ${field.label}`}
        incrementLabel={`En ajouter : ${field.label}`}
        onChange={(count) => onChange(emptyIfZero(String(count)))}
        className="font-serif text-[2.125rem] leading-[1.2] [&_button:focus-visible]:outline-offset-2!"
      />
      <FormError className="basis-full leading-normal">{error}</FormError>
    </div>
  );
}
