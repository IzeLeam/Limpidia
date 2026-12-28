import { test, expect } from "vitest";

import { isSignUpAllowed } from "./sign-up-access";

test("only the listed addresses can sign up; an empty list means closed", () => {
  const list = " Alice@Example.com, bob@example.com;carole@example.com\n";
  expect(isSignUpAllowed("alice@example.com", list)).toBe(true);
  expect(isSignUpAllowed(" CAROLE@example.com", list)).toBe(true);
  expect(isSignUpAllowed("eve@example.com", list)).toBe(false);
  expect(isSignUpAllowed("alice@example.com", "")).toBe(false);
  expect(isSignUpAllowed("", list)).toBe(false);
  expect(isSignUpAllowed("eve@example.com", "*")).toBe(true);
});
