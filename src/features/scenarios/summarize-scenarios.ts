import { changedAnswers, type Answers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { totalDue } from "@/features/tax-statement/total-due";

import type { StoredScenario } from "./stored-scenario";

export type OpenScenario = StoredScenario & { id: string };

export type ScenarioSummary = {
  id: string;
  name: string;
  changedCount: number;
  /** Null: the scenario holds an error. */
  total: number | null;
  /** Null: the scenario or the tax file holds an error. */
  difference: number | null;
};

/** Tax and social levies, or null when the answers hold an error. */
export function totalOf(answers: Answers) {
  const { result } = validateAnswers(answers);
  return result && totalDue(result);
}

/** What the list of scenarios shows: the total of the tax file, and each scenario against it. */
export function summarizeScenarios(baseAnswers: Answers, scenarios: OpenScenario[]) {
  const baseTotal = totalOf(baseAnswers);
  const summaries = scenarios.map(({ id, name, changes }): ScenarioSummary => {
    const answers = { ...baseAnswers, ...changes };
    const total = totalOf(answers);
    return {
      id,
      name,
      changedCount: Object.keys(changedAnswers(baseAnswers, answers)).length,
      total,
      difference: total === null || baseTotal === null ? null : Math.round(total - baseTotal),
    };
  });
  return { baseTotal, summaries };
}
