import { test } from "node:test";
import assert from "node:assert/strict";
import { attends, dureeTrajet, jouer } from "./mascotte.ts";

test("l'allure est la durée d'un trajet de 400 px, bornée aux extrêmes", () => {
  assert.equal(Math.round(dureeTrajet(400, 900) / 10), 90);
  assert.equal(Math.round(dureeTrajet(400, 1200) / 10), 120);
  assert.equal(dureeTrajet(0, 1000), 850);
  assert.equal(dureeTrajet(5000, 1000), 1700);
});

test("arrêter une suite l'interrompt en pleine pause", async () => {
  let fini = false;
  const suite = jouer(async (signal) => { await attends(20, signal); fini = true; });
  suite.abort();
  await new Promise((ok) => setTimeout(ok, 40));
  assert.equal(fini, false);
});
