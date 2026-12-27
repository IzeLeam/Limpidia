import { expect, test } from "vitest";

import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";

import { averageRate, marginalRate, splitByBracket } from "./rates";

const { brackets } = TAX_PARAMETERS[2026];

test("the income of a share is split between the brackets it reaches", () => {
  const bands = splitByBracket(30000, brackets);
  expect(bands.map(({ amount }) => amount)).toEqual([11600, 17979, 421]);
});

test("the marginal rate is the one of the highest bracket reached", () => {
  expect(marginalRate(11600, brackets)).toBe(0);
  expect(marginalRate(11601, brackets)).toBe(11);
  expect(marginalRate(200000, brackets)).toBe(45);
});

test("a refund or an empty household has an average rate of zero", () => {
  expect(averageRate(-500, 20000)).toBe(0);
  expect(averageRate(0, 0)).toBe(0);
  expect(averageRate(2554, 31925)).toBe(8);
});
