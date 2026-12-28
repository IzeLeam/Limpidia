import { test, afterEach, vi, expect } from "vitest";

import { createVaultKey, unlockKey } from "@/features/vault/crypto";

import { changePassword } from "./change-password";

const CURRENT = "velvet orbit cactus lantern";
const NEW = "another long passphrase here";
const { vaultKey } = await createVaultKey(CURRENT);

/** Answers the reading of the key, then the change. */
function stubApi(...responses: Response[]) {
  const fetch = vi.fn<(path: string, init: RequestInit) => Promise<Response>>();
  for (const response of responses) fetch.mockResolvedValueOnce(response);
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
const storedKey = () => Response.json({ userId: "u1", vaultKey });

afterEach(() => {
  vi.unstubAllGlobals();
});

test("sends the data key wrapped with the new password, along with the change", async () => {
  const fetch = stubApi(storedKey(), new Response(null, { status: 204 }));
  expect(await changePassword(CURRENT, NEW)).toBeNull();
  const body = JSON.parse(String(fetch.mock.calls[1][1].body));
  expect(body.newPassword).toBe(NEW);
  await expect(unlockKey(body.vaultKey, NEW)).resolves.not.toThrow();
});

test("a wrong current password is refused before anything is sent", async () => {
  const fetch = stubApi(storedKey());
  expect(String(await changePassword("not the right one", NEW))).toMatch(/actuel incorrect/);
  expect(fetch.mock.calls.length).toBe(1);
});

test("says why the change was refused, or that the server cannot be reached", async () => {
  stubApi(
    storedKey(),
    Response.json({ error: "Trop facile.", code: "WEAK_PASSWORD" }, { status: 400 }),
  );
  expect(await changePassword(CURRENT, NEW)).toBe("Trop facile.");
  stubApi(storedKey(), Response.json({ error: "Session expirée." }, { status: 401 }));
  expect(await changePassword(CURRENT, NEW)).toBe("Session expirée.");
  stubApi(Response.json({}, { status: 500 }));
  expect(String(await changePassword(CURRENT, NEW))).toMatch(/Connexion perdue/);
});
