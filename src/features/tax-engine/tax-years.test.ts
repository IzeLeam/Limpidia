import assert from "node:assert/strict";

import { test } from "vitest";

import { TAX_YEARS } from "./tax-years";

// The terms of sale promise season N until 31 December N included, and access follows the newest tax year: adding one
// earlier would lock paying members out. 2027, the first season sold, locked nobody out.
test("a new tax year does not open before 1 January", () => {
  assert.ok(
    TAX_YEARS[0] === "2027" || Date.now() >= Date.parse(`${TAX_YEARS[0]}-01-01T00:00:00+01:00`),
    `${TAX_YEARS[0]} opens too early`,
  );
});
