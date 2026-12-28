import { test, expect } from "vitest";

import { estimateIdeas } from "./scenario-ideas";

test("some ideas save tax, others cost some, and the scale holds the most expensive ones", () => {
  const { baseTax, ideas, highestTax } = estimateIdeas();
  expect(ideas.some(({ effect }) => effect < 0)).toBeTruthy();
  const costly = ideas.filter(({ effect }) => effect > 0);
  expect(costly.length).toBeGreaterThan(0);
  expect(highestTax).toBe(baseTax + costly.reduce((total, { effect }) => total + effect, 0));
});
