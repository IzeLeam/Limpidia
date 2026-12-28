import { test, expect } from "vitest";

import { checkPassword } from "./password";

test("rejects short, common and personal passwords", () => {
  expect(checkPassword("Sh0rt!pass").ok).toBe(false); // < 12 characters
  expect(checkPassword("Password123!").ok).toBe(false); // common pattern
  expect(checkPassword("azertyuiop123").ok).toBe(false); // keyboard walk
  expect(checkPassword("camilledurand2024", ["camille.durand@acme.com"]).ok).toBe(false); // from the email
});

test("accepts long unrelated passphrases", () => {
  const check = checkPassword("velvet orbit cactus lantern");
  expect(check.ok, check.message).toBe(true);
  expect(check.score).toBeGreaterThanOrEqual(3);
});

test("explains why a password is refused", () => {
  expect(checkPassword("short").message).toMatch(/12 caractères/);
  expect(checkPassword("Password123!").message).not.toBe("");
});
