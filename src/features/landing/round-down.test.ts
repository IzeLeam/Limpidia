import { test, expect } from "vitest";

import { roundDownForDisplay } from "./round-down";

test("the headcount shown never exceeds the real one", () => {
  const expectations = [
    [0, 0],
    [9, 0],
    [10, 10],
    [12, 10],
    [49, 40],
    [50, 50],
    [158, 150],
    [1249, 1200],
  ];
  for (const [count, shown] of expectations) expect(roundDownForDisplay(count)).toBe(shown);
});
