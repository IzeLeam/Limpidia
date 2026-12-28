import { test, expect } from "vitest";

import { withdrawalCutoff } from "./withdrawal-period";

test("a purchase can be withdrawn from for 14 days, plus 3 for weekends and public holidays", () => {
  const cutoff = withdrawalCutoff(Date.parse("2027-04-18T10:00:00Z"));
  expect(cutoff).toStrictEqual(new Date("2027-04-01T10:00:00Z"));
});
