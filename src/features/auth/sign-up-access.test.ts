import assert from "node:assert/strict";

import { test } from "vitest";

import { isSignUpAllowed } from "./sign-up-access";

test("seules les adresses listées peuvent s'inscrire ; liste vide = fermé", () => {
  const list = " Alice@Exemple.fr, bob@exemple.fr;carole@exemple.fr\n";
  assert.equal(isSignUpAllowed("alice@exemple.fr", list), true);
  assert.equal(isSignUpAllowed(" CAROLE@exemple.fr", list), true);
  assert.equal(isSignUpAllowed("eve@exemple.fr", list), false);
  assert.equal(isSignUpAllowed("alice@exemple.fr", ""), false);
  assert.equal(isSignUpAllowed("", list), false);
  assert.equal(isSignUpAllowed("eve@exemple.fr", "*"), true);
});
