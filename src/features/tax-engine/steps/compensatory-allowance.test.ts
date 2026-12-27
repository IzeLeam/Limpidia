import { expect, test } from "vitest";

import { withDefaults, type HouseholdAnswers } from "@/features/tax-engine/answers";

import { compensatoryAllowanceBase } from "./compensatory-allowance";

const base = (answers: Partial<HouseholdAnswers>) =>
  compensatoryAllowanceBase(withDefaults(answers), 30500);

test("a capital that replaces an annuity counts for what is paid, in proportion above the cap", () => {
  expect(base({ "7WN": 10000, "7WO": 20000, "7WM": 15000 })).toBe(10000);
  // 30,500 × (30,000 / 61,000) × (10,000 / 30,000)
  expect(base({ "7WN": 10000, "7WO": 61000, "7WM": 30000 })).toBe(5000);
  expect(base({ "7WN": 30000, "7WO": 61000, "7WM": 30000 })).toBe(15000);
});

test("payments above what was decided give nothing", () => {
  expect(base({ "7WN": 20000, "7WO": 10000 })).toBe(0);
  expect(base({ "7WN": 20000, "7WO": 30000, "7WM": 10000 })).toBe(0);
});

test("the amount carried over from last year replaces the computation", () => {
  expect(base({ "7WP": 8000, "7WN": 1000, "7WO": 1000 })).toBe(8000);
});
