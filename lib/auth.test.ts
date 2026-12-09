import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./safe-next.ts";
import { authErrorMessage } from "./auth-errors.ts";

test("safeNext keeps same-origin paths only", () => {
  assert.equal(safeNext("/pro?x=1"), "/pro?x=1");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "evil", "", null, undefined]) {
    assert.equal(safeNext(bad), "/dashboard", String(bad));
  }
});

test("authErrorMessage maps codes, rate limits and unknown errors", () => {
  assert.equal(authErrorMessage(null), "");
  assert.equal(authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" }), "Incorrect email or password.");
  assert.match(authErrorMessage({ status: 429, code: "INVALID_EMAIL_OR_PASSWORD" }), /Too many attempts/);
  assert.equal(authErrorMessage({ code: "SOMETHING_NEW", message: "Raw message" }), "Raw message");
  assert.match(authErrorMessage({}), /Something went wrong/);
});
