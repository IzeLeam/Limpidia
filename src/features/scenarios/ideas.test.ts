import { test, expect } from "vitest";

import { blankAnswers } from "@/features/tax-form/answers";

import { previewIdeas } from "./ideas";

test("the preview prices a single idea, on the tax file of the member", () => {
  const effects = previewIdeas({ ...blankAnswers(), "1AJ": "42000" }).map((i) => i.effect);
  expect(effects).toStrictEqual([-330, null, null, null]); // gift: 66% of 500 €
});

test("the amount adds to the one of the tax file, which is left untouched", () => {
  const base = { ...blankAnswers(), "1AJ": "42000", "7UF": "100" };
  expect(previewIdeas(base)[0].effect).toBe(-330);
  expect(base["7UF"]).toBe("100");
});

test("without tax, the preview goes on to the first idea that changes something", () => {
  const effects = previewIdeas(blankAnswers()).map((i) => i.effect);
  expect(effects[0]).toBeNull();
  expect(effects.filter((e) => e !== null).length).toBeLessThanOrEqual(1);
});
