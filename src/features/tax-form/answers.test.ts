import { test, expect } from "vitest";

import { blankAnswers, changedAnswers } from "./answers";

test("changedAnswers keeps only the boxes that differ from the tax file", () => {
  const base = { ...blankAnswers(), "1AJ": "30000" };
  expect(changedAnswers(base, { ...base, "1AJ": "32000", "2OP": true })).toStrictEqual({
    "1AJ": "32000",
    "2OP": true,
  });
  expect(changedAnswers(base, base)).toStrictEqual({});
});
