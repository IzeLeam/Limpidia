import { FAMILY_STATUSES, RESIDENCES, type AnswerValue } from "./answers";

// Answers without a code on the official form
const NAMES: Record<string, string> = {
  familyStatus: "Situation de famille",
  residence: "Lieu de résidence",
  otherIncome: "Autres revenus",
  otherReductions: "Autres réductions",
  otherCredits: "Autres crédits",
  notTaxable2025: "Retraité non imposable en 2025",
};
const CHOICES: Record<string, Record<string, string>> = {
  familyStatus: FAMILY_STATUSES,
  residence: RESIDENCES,
};

/** Null: the answer goes by its official code. */
export const answerName = (code: string) => NAMES[code] ?? null;

/** An answer in words, to show the one a scenario replaces. */
export function describeAnswer(code: string, answer: AnswerValue | undefined) {
  if (typeof answer === "boolean") return answer ? "cochée" : "non cochée";
  if (!answer?.trim()) return "vide";
  return CHOICES[code]?.[answer] ?? answer;
}
