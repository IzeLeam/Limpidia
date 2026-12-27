import assert from "node:assert/strict";

import { test } from "vitest";

import { wait, travelDuration, play } from "./motion";

test("l'allure est la durée d'un trajet de 400 px, bornée aux extrêmes", () => {
  assert.equal(Math.round(travelDuration(400, 900) / 10), 90);
  assert.equal(Math.round(travelDuration(400, 1200) / 10), 120);
  assert.equal(travelDuration(0, 1000), 850);
  assert.equal(travelDuration(5000, 1000), 1700);
});

test("arrêter une suite l'interrompt en pleine pause", async () => {
  let fini = false;
  const suite = play(async (signal) => {
    await wait(20, signal);
    fini = true;
  });
  suite.abort();
  await new Promise((ok) => setTimeout(ok, 40));
  assert.equal(fini, false);
});
