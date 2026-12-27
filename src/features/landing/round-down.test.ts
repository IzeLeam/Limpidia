import assert from "node:assert/strict";

import { test } from "vitest";

import { roundDownForDisplay } from "./round-down";

test("l'effectif affiché ne dépasse jamais le vrai", () => {
  const attendus = [
    [0, 0],
    [9, 0],
    [10, 10],
    [12, 10],
    [49, 40],
    [50, 50],
    [158, 150],
    [1249, 1200],
  ];
  for (const [n, displayed] of attendus) assert.equal(roundDownForDisplay(n), displayed);
});
