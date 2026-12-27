// Idées chiffrées sur le dossier du membre : ce qu'une comparaison lui apprendrait
import { parseAmount, validateAnswers, type Answers } from "@/features/tax-form/model";

const IDEAS: { label: string; code: string; amount: number }[] = [
  { label: "Donner 500 € à une association", code: "7UF", amount: 500 },
  { label: "Verser 1 000 € sur un plan d’épargne retraite", code: "6NS", amount: 1000 },
  { label: "Payer 1 000 € d’aide à domicile", code: "7DB", amount: 1000 },
  { label: "Toucher 3 000 € de prime", code: "1AJ", amount: 3000 },
];

// effet : écart d'impôt et de prélèvements sociaux, donné pour la première idée qui change quelque chose ; null pour les autres
export function previewIdeas(base: Answers): { label: string; effect: number | null }[] {
  const total = (s: Answers) => {
    const r = validateAnswers(s).result;
    return r && r.netTax + r.socialLevies;
  };
  const startAmount = total(base);
  let shown = false;
  return IDEAS.map(({ label, code, amount }) => {
    const afterIdea =
      shown || startAmount === null
        ? null
        : total({ ...base, [code]: String((parseAmount(base[code]) || 0) + amount) });
    const effect =
      afterIdea === null || startAmount === null ? 0 : Math.round(afterIdea - startAmount);
    if (effect) shown = true;
    return { label, effect: effect || null };
  });
}
