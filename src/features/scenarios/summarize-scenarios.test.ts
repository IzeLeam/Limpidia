import { expect, test } from "vitest";

import { blankAnswers } from "@/features/tax-form/answers";

import { summarizeScenarios } from "./summarize-scenarios";

const base = { ...blankAnswers(), "1AJ": "42000" };
const scenario = (changes: Record<string, string>) => ({ id: "a", name: "Un don", changes });

test("compares each scenario with the tax file", () => {
  const { baseTotal, summaries } = summarizeScenarios(base, [scenario({ "7UF": "500" })]);
  expect(summaries).toEqual([
    { id: "a", name: "Un don", changedCount: 1, total: Number(baseTotal) - 330, difference: -330 },
  ]);
});

test("a change equal to the tax file does not count", () => {
  const { summaries } = summarizeScenarios(base, [scenario({ "1AJ": "42000" })]);
  expect(summaries[0]).toMatchObject({ changedCount: 0, difference: 0 });
});

test("gives no total and no difference when a box holds an error", () => {
  const { summaries } = summarizeScenarios(base, [scenario({ "1AJ": "abc" })]);
  expect(summaries[0]).toMatchObject({ total: null, difference: null });

  const fromBrokenBase = summarizeScenarios({ ...base, "1AJ": "abc" }, [scenario({ "1AJ": "1" })]);
  expect(fromBrokenBase.baseTotal).toBeNull();
  expect(fromBrokenBase.summaries[0].difference).toBeNull();
});
