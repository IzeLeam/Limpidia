import { type HouseholdAnswers } from "./answers";
import { computeTax } from "./compute-tax";

type FilledBoxes = Partial<HouseholdAnswers>;

export const tax2026 = (answers: FilledBoxes) => computeTax(answers, "2026");
export const tax2027 = (answers: FilledBoxes) => computeTax(answers, "2027");
