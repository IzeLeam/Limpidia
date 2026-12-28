import { test, expect } from "vitest";

import { estimateIdeas, taxWithIdeas } from "./scenario-ideas";

test("an idea alone has the effect announced, and none changes nothing", () => {
  const { baseTax, ideas } = estimateIdeas();
  expect(taxWithIdeas([])).toBe(baseTax);
  for (const { id, effect } of ideas) expect(taxWithIdeas([id]) - baseTax).toBe(effect);
});

test("some ideas save tax, others cost some, and the scale holds the most expensive ones", () => {
  const { baseTax, ideas, highestTax } = estimateIdeas();
  expect(ideas.some(({ effect }) => effect < 0)).toBeTruthy();
  const costly = ideas.filter(({ effect }) => effect > 0);
  expect(costly.length).toBeGreaterThan(0);
  expect(highestTax).toBe(baseTax + costly.reduce((total, { effect }) => total + effect, 0));
});
