import { APIError, createAuthMiddleware } from "better-auth/api";

import { checkPassword } from "@/lib/password";

const SIGN_UP_PATH = "/sign-up/email";
const MAX_NAME_LENGTH = 100;

// Every endpoint that sets a password, and the field that holds it.
// set-password is server-only (auth.api.setPassword) but runs the same hooks.
const PASSWORD_FIELDS: Record<string, "password" | "newPassword"> = {
  [SIGN_UP_PATH]: "password",
  "/change-password": "newPassword",
  "/reset-password": "newPassword",
  "/set-password": "newPassword",
};

/** Better Auth hook: refuses weak passwords everywhere one is set, and asks for both names at sign-up. */
export const passwordHook = createAuthMiddleware(async (ctx) => {
  const field = PASSWORD_FIELDS[ctx.path];
  if (!field) return;
  const body = (ctx.body ?? {}) as Record<string, unknown>;
  const names = ctx.path === SIGN_UP_PATH ? readNames(body) : null;

  const userInputs = names ? [String(body.email ?? ""), names.firstName, names.lastName] : [];
  const check = checkPassword(String(body[field] ?? ""), userInputs);
  if (!check.ok)
    throw new APIError("BAD_REQUEST", { code: "WEAK_PASSWORD", message: check.message });

  if (!names) return;
  // `name` stays Better Auth's display name, derived here so that the three never disagree
  const name = `${names.firstName} ${names.lastName}`;
  return { context: { body: { ...body, ...names, name } } };
});

function readNames(body: Record<string, unknown>) {
  const firstName = cleanName(body.firstName);
  const lastName = cleanName(body.lastName);
  if (!firstName || !lastName) {
    throw new APIError("BAD_REQUEST", {
      code: "NAME_REQUIRED",
      message: "Le prénom et le nom sont obligatoires.",
    });
  }
  return { firstName, lastName };
}

const cleanName = (value: unknown) =>
  typeof value === "string" ? value.trim().slice(0, MAX_NAME_LENGTH) : "";
