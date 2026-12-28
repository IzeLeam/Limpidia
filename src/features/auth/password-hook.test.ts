import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { test, expect } from "vitest";

import { passwordHook } from "./password-hook";

const db: Record<string, Record<string, unknown>[]> = {
  user: [],
  session: [],
  account: [],
  verification: [],
};
const auth = betterAuth({
  baseURL: "http://localhost:3000",
  secret: "test-secret-test-secret-test-secret",
  database: memoryAdapter(db),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      firstName: { type: "string", required: false },
      lastName: { type: "string", required: false },
    },
  },
  hooks: { before: passwordHook },
});

const STRONG = "velvet orbit cactus lantern";

const signUp = (fields: {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
}) =>
  auth.api.signUpEmail({
    body: {
      email: "camille.durand@example.com",
      name: "Someone else",
      password: STRONG,
      firstName: "Camille",
      lastName: "Durand",
      ...fields,
    },
  });
const refusedWith = (code: string) => ({ body: { code } });

test("a sign-up needs both names and a strong password", async () => {
  await expect(signUp({ firstName: "  " })).rejects.toMatchObject(refusedWith("NAME_REQUIRED"));
  await expect(signUp({ password: "Password123!" })).rejects.toMatchObject(
    refusedWith("WEAK_PASSWORD"),
  );
  await expect(signUp({ password: "camilledurand2024" })).rejects.toMatchObject(
    refusedWith("WEAK_PASSWORD"),
  );
  expect(db.user.length).toBe(0);
});

test("the display name is derived from the two names", async () => {
  const { user } = await signUp({ firstName: " Camille " });
  expect(user.name).toBe("Camille Durand");
});

test("a password change follows the same policy", async () => {
  const email = "alex.martin@example.com";
  await signUp({ email });
  const { headers } = await auth.api.signInEmail({
    body: { email, password: STRONG },
    returnHeaders: true,
  });
  const cookie = headers
    .getSetCookie()
    .map((line) => line.split(";")[0])
    .join("; ");
  const changeTo = (newPassword: string) =>
    auth.api.changePassword({
      headers: new Headers({ cookie }),
      body: { currentPassword: STRONG, newPassword },
    });
  await expect(changeTo("Password123!")).rejects.toMatchObject(refusedWith("WEAK_PASSWORD"));
  await expect(changeTo("another long passphrase here")).resolves.not.toThrow();
});
