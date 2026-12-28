import { test, expect } from "vitest";

import { authErrorMessage } from "./auth-errors";
import { safeNext } from "./safe-next";

test("safeNext keeps same-origin paths only", () => {
  expect(safeNext("/dossier?x=1")).toBe("/dossier?x=1");
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "evil",
    "",
    null,
    undefined,
  ]) {
    expect(safeNext(bad), String(bad)).toBe("/dossier");
  }
});

test("authErrorMessage maps codes, rate limits and unknown errors", () => {
  expect(authErrorMessage(null)).toBe("");
  expect(authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" })).toBe(
    "Adresse e-mail ou mot de passe incorrect.",
  );
  expect(authErrorMessage({ status: 429, code: "INVALID_EMAIL_OR_PASSWORD" })).toMatch(
    /Trop de tentatives/,
  );
  expect(authErrorMessage({ code: "SOMETHING_NEW", message: "Raw message" })).toBe("Raw message");
  expect(authErrorMessage({})).toMatch(/Une erreur est survenue/);
});
