import { assert, test, expect } from "vitest";

import { toCalculationSteps } from "./calculation-steps";
import { calculateTax, INITIAL_HOUSEHOLD, type Household, type VariantId } from "./demo-household";

function stepsOf(household: Partial<Household>, variant?: VariantId) {
  const result = calculateTax({ ...INITIAL_HOUSEHOLD, ...household }, variant);
  assert(result);
  return toCalculationSteps(result);
}

test("the steps lead from the wages to the tax", () => {
  const { steps, total } = stepsOf({});
  const [wages, allowance, taxableIncome, scale, relief] = steps.map((step) => step.amount);
  expect(wages).toBe(42000);
  expect(wages - allowance).toBe(taxableIncome);
  expect(scale - relief).toBe(total.amount);
  expect(total.label).toMatch(/^Impôt \d{4}$/);
});

test("a couple's wages are added up and its shares agree in number", () => {
  const { steps } = stepsOf({ isCouple: true, wages: 58001 });
  expect(steps[0].amount).toBe(58001);
  expect(steps[3].label).toBe("Barème, 2 parts");
  expect(stepsOf({ childCount: 1 }).steps[3].label).toBe("Barème, 1,5 part");
});

test("credits above the tax become a refund, shown as a positive amount", () => {
  const { steps, total } = stepsOf({ wages: 18000 }, "homeHelp");
  expect(total.label).toBe("Restitution");
  expect(total.amount).toBeGreaterThan(0);
  expect(steps[3].amount - steps[4].amount).toBe(-total.amount);
});
