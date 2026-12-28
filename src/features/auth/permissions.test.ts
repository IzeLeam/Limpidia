import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { admin } from "better-auth/plugins";
import { test, expect } from "vitest";

import { ac, adminRole, roles, userRole } from "./permissions";

test("admin role cannot read members' data", () => {
  for (const action of [
    "impersonate",
    "impersonate-admins",
    "set-password",
    "set-email",
    "update",
    "get",
  ] as const) {
    expect(adminRole.authorize({ user: [action] }).success, action).toBe(false);
  }
  expect(adminRole.authorize({ user: ["list", "set-role", "delete"] }).success).toBe(true);
  expect(userRole.authorize({ user: ["list"] }).success).toBe(false);
});

// the same roles wired into the plugin, as auth.ts does: what /admin uses works, the rest is refused
test("admin endpoints follow the roles", async () => {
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
    plugins: [admin({ ac, roles })],
  });
  const password = "velvet orbit cactus lantern";
  const { user: boss } = await auth.api.signUpEmail({
    body: { email: "boss@example.com", password, name: "Boss" },
  });
  const { user: member } = await auth.api.signUpEmail({
    body: { email: "member@example.com", password, name: "Member" },
  });
  (db.user.find((u) => u.id === boss.id) as { role: string }).role = "admin";
  const signIn = await auth.api.signInEmail({
    body: { email: "boss@example.com", password },
    asResponse: true,
  });
  const headers = new Headers({
    cookie: signIn.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; "),
  });

  const status = (call: Promise<unknown>) =>
    call.then(
      () => 200,
      (e: { statusCode?: number }) => e.statusCode ?? 500,
    );

  expect(await status(auth.api.listUsers({ headers, query: {} }))).toBe(200);
  expect(
    await status(auth.api.setRole({ headers, body: { userId: member.id, role: "admin" } })),
  ).toBe(200);
  expect(
    await status(auth.api.setRole({ headers, body: { userId: member.id, role: "user" } })),
  ).toBe(200);
  expect(await status(auth.api.impersonateUser({ headers, body: { userId: member.id } }))).toBe(
    403,
  );
  expect(
    await status(
      auth.api.setUserPassword({
        headers,
        body: { userId: member.id, newPassword: "another long passphrase here" },
      }),
    ),
  ).toBe(403);
  expect(await status(auth.api.removeUser({ headers, body: { userId: member.id } }))).toBe(200);
  expect(db.user.some((u) => u.id === member.id)).toBe(false);
});
