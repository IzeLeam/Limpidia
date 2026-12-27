import { test } from "vitest";
import assert from "node:assert/strict";
import { previewIdeas } from "./ideas";
import { blankAnswers } from "@/features/tax-form/model";

test("l'aperçu chiffre une seule idée, sur le dossier du membre", () => {
  const questionEffects = previewIdeas({ ...blankAnswers(), "1AJ": "42000" }).map((i) => i.effect);
  assert.deepEqual(questionEffects, [-330, null, null, null]); // don : 66 % de 500 €
});

test("le montant s'ajoute à celui du dossier, qui n'est pas modifié", () => {
  const base = { ...blankAnswers(), "1AJ": "42000", "7UF": "100" };
  assert.equal(previewIdeas(base)[0].effect, -330);
  assert.equal(base["7UF"], "100");
});

test("sans impôt, l'aperçu passe à la première idée qui change quelque chose", () => {
  const questionEffects = previewIdeas(blankAnswers()).map((i) => i.effect);
  assert.equal(questionEffects[0], null);
  assert.ok(questionEffects.filter((e) => e !== null).length <= 1);
});
