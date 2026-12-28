import { test, expect } from "vitest";

import { play, travelDuration, wait } from "./motion";

test("the pace is the duration of a 400 px trip, bounded at both ends", () => {
  expect(Math.round(travelDuration(400, 900) / 10)).toBe(90);
  expect(Math.round(travelDuration(400, 1200) / 10)).toBe(120);
  expect(travelDuration(0, 1000)).toBe(850);
  expect(travelDuration(5000, 1000)).toBe(1700);
});

test("aborting a sequence interrupts it in the middle of a pause", async () => {
  let finished = false;
  const sequence = play(async (signal) => {
    await wait(20, signal);
    finished = true;
  });
  sequence.abort();
  await new Promise((resolve) => setTimeout(resolve, 40));
  expect(finished).toBe(false);
});
