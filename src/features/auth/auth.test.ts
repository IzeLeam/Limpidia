import assert from "node:assert/strict";

import { test } from "vitest";

import { authErrorMessage } from "./auth-errors";
import { safeNext } from "./safe-next";

test("safeNext keeps same-origin paths only", () => {
  assert.equal(safeNext("/dossier?x=1"), "/dossier?x=1");
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "evil",
    "",
    null,
    undefined,
  ]) {
    assert.equal(safeNext(bad), "/dossier", String(bad));
  }
});

test("authErrorMessage maps codes, rate limits and unknown errors", () => {
  assert.equal(authErrorMessage(null), "");
  assert.equal(
    authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" }),
    "Adresse e-mail ou mot de passe incorrect.",
  );
  assert.match(
    authErrorMessage({ status: 429, code: "INVALID_EMAIL_OR_PASSWORD" }),
    /Trop de tentatives/,
  );
  assert.equal(authErrorMessage({ code: "SOMETHING_NEW", message: "Raw message" }), "Raw message");
  assert.match(authErrorMessage({}), /Une erreur est survenue/);
});
