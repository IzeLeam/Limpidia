import { test, expect, vi } from "vitest";

import { authClient } from "./auth-client";
import { authErrorMessage } from "./auth-errors";
import { safeNext } from "./safe-next";

test("safeNext keeps same-origin paths only", () => {
  expect(safeNext("/dossier?x=1")).toBe("/dossier?x=1");
  for (const bad of [
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "/.//evil.com",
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
  expect(authErrorMessage({ code: "WEAK_PASSWORD", message: "Trop simple." })).toBe("Trop simple.");
  expect(authErrorMessage({ code: "SOMETHING_NEW", message: "Raw message" })).toMatch(
    /Une erreur est survenue/,
  );
  expect(authErrorMessage({})).toMatch(/Une erreur est survenue/);
});

test("without network, a call gives an error instead of throwing", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
  const { error } = await authClient.requestPasswordReset({ email: "a@example.com" });
  expect(authErrorMessage(error)).toBe("Connexion perdue. Réessayez.");
  vi.unstubAllGlobals();
});
