import { test, expect } from "vitest";

import { canWithdraw } from "./withdrawal-period";

const DAY_MS = 86_400_000;
const createdAt = new Date("2027-04-01T10:00:00Z");
const daysLater = (days: number) => createdAt.getTime() + days * DAY_MS;
const paid = { paymentId: "pi_1", createdAt };

test("a purchase can be withdrawn from for 14 days, plus 3 for weekends and public holidays", () => {
  expect(canWithdraw(paid, daysLater(0))).toBe(true);
  expect(canWithdraw(paid, daysLater(14))).toBe(true);
  expect(canWithdraw(paid, daysLater(17) - 1)).toBe(true);
  expect(canWithdraw(paid, daysLater(17))).toBe(false);
});

test("there is nothing to withdraw from without a payment", () => {
  expect(canWithdraw(undefined, daysLater(1))).toBe(false);
  expect(canWithdraw({ paymentId: null, createdAt }, daysLater(1))).toBe(false);
});
