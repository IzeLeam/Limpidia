import { FormError, FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { isCouple, type Answers } from "@/features/tax-form/answers";
import { type Validation } from "@/features/tax-form/validation";

type BirthYearCode = "0DA" | "0DB";

/** Asked to pensioners only: from 65 on, a modest income gets one more allowance. */
export function BirthYearFields({
  answers,
  errors,
  onChange,
}: {
  answers: Answers;
  errors: Validation["errors"];
  onChange: (code: BirthYearCode, value: string) => void;
}) {
  const fields: { code: BirthYearCode; label: string }[] = [
    { code: "0DA", label: "Votre année de naissance" },
    ...(isCouple(answers)
      ? [{ code: "0DB" as const, label: "Année de naissance de votre conjoint" }]
      : []),
  ];
  return (
    <div className="mt-8 grid max-w-md gap-5 sm:grid-cols-2 sm:items-end">
      {fields.map(({ code, label }) => {
        const errorId = `${code}-error`;
        return (
          <FormField key={code} label={label} htmlFor={code}>
            <Input
              id={code}
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              placeholder="aaaa"
              value={String(answers[code])}
              aria-invalid={errors[code] ? true : undefined}
              aria-describedby={errors[code] ? errorId : undefined}
              onChange={(event) => onChange(code, event.target.value)}
            />
            <FormError id={errorId}>{errors[code]}</FormError>
          </FormField>
        );
      })}
    </div>
  );
}
