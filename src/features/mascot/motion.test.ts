import { test, expect } from "vitest";

import { play, wait } from "./motion";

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
