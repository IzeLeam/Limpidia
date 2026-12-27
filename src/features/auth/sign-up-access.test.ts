import { test } from "vitest";
import assert from "node:assert/strict";
import { inscriptionAutorisee } from "./sign-up-access";

test("seules les adresses listées peuvent s'inscrire ; liste vide = fermé", () => {
  const liste = " Alice@Exemple.fr, bob@exemple.fr;carole@exemple.fr\n";
  assert.equal(inscriptionAutorisee("alice@exemple.fr", liste), true);
  assert.equal(inscriptionAutorisee(" CAROLE@exemple.fr", liste), true);
  assert.equal(inscriptionAutorisee("eve@exemple.fr", liste), false);
  assert.equal(inscriptionAutorisee("alice@exemple.fr", ""), false);
  assert.equal(inscriptionAutorisee("", liste), false);
  assert.equal(inscriptionAutorisee("eve@exemple.fr", "*"), true);
});
