import { amountOf, type Answers } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { validateAnswers } from "@/features/tax-form/validation";
import { totalDue } from "@/features/tax-statement/total-due";

const IDEAS: { label: string; code: AnswerCode; amount: number }[] = [
  { label: "Donner 500 € à une association", code: "7UF", amount: 500 },
  { label: "Verser 1 000 € sur un plan d’épargne retraite", code: "6NS", amount: 1000 },
  { label: "Payer 1 000 € d’aide à domicile", code: "7DB", amount: 1000 },
  { label: "Toucher 3 000 € de prime", code: "1AJ", amount: 3000 },
];

/** Tax and social levies, or null when the tax file has an error. */
function totalTax(answers: Answers) {
  const { result } = validateAnswers(answers);
  return result && totalDue(result);
}

/** What a comparison would teach the member. Only the first idea that changes something is priced. */
export function previewIdeas(base: Answers): { label: string; effect: number | null }[] {
  const baseTax = totalTax(base);
  let isPriced = false;
  return IDEAS.map(({ label, code, amount }) => {
    if (isPriced || baseTax === null) return { label, effect: null };
    const newTax = totalTax({ ...base, [code]: String(amountOf(base, code) + amount) });
    const effect = newTax === null ? 0 : Math.round(newTax - baseTax);
    isPriced = effect !== 0;
    return { label, effect: effect || null };
  });
}
