import { test, expect } from "vitest";

import { takeFeedbackSlot } from "./rate-limit";

test("five messages an hour per member, then a wait", () => {
  const start = 1_000_000_000;
  for (let i = 0; i < 5; i++) expect(takeFeedbackSlot("u1", start + i)).toBe(true);
  expect(takeFeedbackSlot("u1", start + 5)).toBe(false);
  expect(takeFeedbackSlot("u2", start + 5)).toBe(true);
  expect(takeFeedbackSlot("u1", start + 3_600_000)).toBe(true);
});
