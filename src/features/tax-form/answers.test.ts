import assert from "node:assert/strict";

import { test } from "vitest";

import { blankAnswers, changedAnswers } from "./answers";

test("changedAnswers keeps only the boxes that differ from the tax file", () => {
  const base = { ...blankAnswers(), "1AJ": "30000" };
  assert.deepEqual(changedAnswers(base, { ...base, "1AJ": "32000", "2OP": true }), {
    "1AJ": "32000",
    "2OP": true,
  });
  assert.deepEqual(changedAnswers(base, base), {});
});
