import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { test, expect } from "vitest";

import { identify } from "./identify";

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
  rateLimit: { enabled: true }, // off by default outside production
  plugins: [identify()],
});

const call = (email: string, ip = "203.0.113.1") =>
  auth.handler(
    new Request("http://localhost:3000/api/auth/identify", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": ip,
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({ email }),
    }),
  );

test("answers password for a known email and sign-up otherwise, nothing more", async () => {
  await auth.api.signUpEmail({
    body: { email: "known@example.com", password: "velvet orbit cactus lantern", name: "K" },
  });
  const known = await call("Known@Example.com", "203.0.113.2");
  expect(known.status).toBe(200);
  expect(await known.json()).toStrictEqual({ next: "password" });
  expect(known.headers.get("cache-control")).toBe("no-store");
  const unknown = await call("new@example.com", "203.0.113.2");
  expect(await unknown.json()).toStrictEqual({ next: "sign-up" });
});

test("rejects invalid emails", async () => {
  expect((await call("not-an-email", "203.0.113.3")).status).toBe(400);
  expect((await call(`${"a".repeat(250)}@example.com`, "203.0.113.3")).status).toBe(400);
});

test("rate limits per IP: 5 per minute", async () => {
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await call("x@example.com", "203.0.113.4")).status);
  expect(statuses).toStrictEqual([200, 200, 200, 200, 200, 429]);
  expect((await call("x@example.com", "203.0.113.5")).status).toBe(200); // other IP unaffected
});
