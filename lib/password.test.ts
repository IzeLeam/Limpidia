import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPassword } from "./password.ts";

test("rejects short, common and personal passwords", () => {
  assert.equal(checkPassword("Sh0rt!pass").ok, false); // < 12 characters
  assert.equal(checkPassword("Password123!").ok, false); // common pattern
  assert.equal(checkPassword("azertyuiop123").ok, false); // keyboard walk
  assert.equal(checkPassword("camilledurand2024", ["camille.durand@acme.com"]).ok, false); // from the email
});

test("accepts long unrelated passphrases", () => {
  const check = checkPassword("velvet orbit cactus lantern");
  assert.equal(check.ok, true, check.message);
  assert.ok(check.score >= 3);
});

test("explains why a password is refused", () => {
  assert.match(checkPassword("short").message, /12 caractères/);
  assert.notEqual(checkPassword("Password123!").message, "");
});
