import { blankAnswers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { formatEuros } from "@/lib/format";

/** Households whose tax differs between the two sets of rules. */
export const EXAMPLES: { label: string; answers: PartialAnswers }[] = [
  {
    label: `Personne seule, salaire de ${formatEuros(42000)}`,
    answers: { "0DA": "1985", "1AJ": "42000" },
  },
  {
    label: `Couple, deux enfants, salaires de ${formatEuros(35000)} et ${formatEuros(25000)}`,
    answers: {
      familyStatus: "M",
      "0DA": "1985",
      "0DB": "1985",
      "0CF": "2",
      "1AJ": "35000",
      "1BJ": "25000",
    },
  },
  {
    label: `Personne seule de 71 ans, retraite de ${formatEuros(30000)}`,
    answers: { "0DA": "1955", "1AS": "30000" },
  },
];

/** Computed by the engine, so that the examples cannot fall behind it. */
export function netTax(answers: PartialAnswers, taxYear: number) {
  const { result } = validateAnswers({ ...blankAnswers(), ...answers, taxYear: `${taxYear}` });
  return result?.netTax ?? 0;
}
