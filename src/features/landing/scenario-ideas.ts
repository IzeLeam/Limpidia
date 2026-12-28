import { blankAnswers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";

import { DEMO_TAX_YEAR } from "./demo-tax-year";

const IDEAS = {
  donation: { label: "je donnais 500 € à une association", boxes: { "7UF": "500" } },
  bonus: { label: "je touchais 3 000 € de prime", boxes: { "1AJ": "45000" } },
  expenses: { label: "je déclarais 6 000 € de frais réels", boxes: { "1AK": "6000" } },
  rent: { label: "je louais un studio 3 000 € par an", boxes: { "4BE": "3000" } },
} satisfies Record<string, { label: string; boxes: PartialAnswers }>;

export type IdeaId = keyof typeof IDEAS;
const IDEA_IDS = Object.keys(IDEAS) as IdeaId[];

/** The engine of the tax file, in the browser: a single person who earns 42,000 €. */
function calculateTax(changes: PartialAnswers) {
  const { result } = validateAnswers({
    ...blankAnswers(),
    taxYear: DEMO_TAX_YEAR,
    familyStatus: "C",
    "1AJ": "42000",
    ...changes,
  });
  if (!result) throw new Error("The household of the demonstration is not valid");
  return Math.round(result.netTax);
}

/** The tax with several ideas together: not the sum of their effects. */
export const taxWithIdeas = (ids: IdeaId[]) =>
  calculateTax(Object.assign({}, ...ids.map((id) => IDEAS[id].boxes)));

/** The tax without any idea, the effect of each one alone, and the greatest amount the bars must show. */
export function estimateIdeas() {
  const baseTax = calculateTax({});
  const ideas = IDEA_IDS.map((id) => ({
    id,
    label: IDEAS[id].label,
    effect: calculateTax(IDEAS[id].boxes) - baseTax,
  }));
  const highestTax = ideas.reduce((total, { effect }) => total + Math.max(0, effect), baseTax);
  return { baseTax, ideas, highestTax };
}
export type EstimatedIdea = ReturnType<typeof estimateIdeas>["ideas"][number];
