import { expect, test } from "vitest";

import { pullProgress } from "./pull";

test("the card ends exactly in place, after a slight rebound", () => {
  const steps = Array.from({ length: 101 }, (_, step) => pullProgress(step / 100));
  expect(steps[0]).toBe(0);
  expect(steps[100]).toBe(1);
  expect(Math.max(...steps)).toBeGreaterThan(1.01);
  expect(Math.max(...steps)).toBeLessThan(1.05);
});
