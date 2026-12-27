import { test } from "vitest";
import assert from "node:assert/strict";
import { apercuIdees } from "./ideas";
import { vierge } from "@/features/tax-form/model";

test("l'aperçu chiffre une seule idée, sur le dossier du membre", () => {
  const effets = apercuIdees({ ...vierge(), "1AJ": "42000" }).map((i) => i.effet);
  assert.deepEqual(effets, [-330, null, null, null]); // don : 66 % de 500 €
});

test("le montant s'ajoute à celui du dossier, qui n'est pas modifié", () => {
  const base = { ...vierge(), "1AJ": "42000", "7UF": "100" };
  assert.equal(apercuIdees(base)[0].effet, -330);
  assert.equal(base["7UF"], "100");
});

test("sans impôt, l'aperçu passe à la première idée qui change quelque chose", () => {
  const effets = apercuIdees(vierge()).map((i) => i.effet);
  assert.equal(effets[0], null);
  assert.ok(effets.filter((e) => e !== null).length <= 1);
});
