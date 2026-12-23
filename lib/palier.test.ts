import assert from "node:assert/strict";
import { test } from "node:test";
import { palier } from "./palier.ts";

test("l'effectif affiché ne dépasse jamais le vrai", () => {
  const attendus = [[0, 0], [9, 0], [10, 10], [12, 10], [49, 40], [50, 50], [158, 150], [1249, 1200]];
  for (const [n, affiche] of attendus) assert.equal(palier(n), affiche);
});
