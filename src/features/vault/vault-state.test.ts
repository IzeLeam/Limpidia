import { test, expect } from "vitest";

import { createVaultKey } from "./crypto";
import { lockedState, stateAfterLoading, type VaultState } from "./vault-state";

const { vaultKey, dek, kit } = await createVaultKey("velvet orbit cactus lantern");
const loading: VaultState = { status: "loading" };

test("without a key in this browser, asks for the secret, or creates the vault on the first visit", () => {
  expect(stateAfterLoading(loading, vaultKey, undefined)).toStrictEqual({
    status: "unlock",
    vaultKey,
  });
  expect(stateAfterLoading(loading, null, undefined)).toStrictEqual({ status: "create" });
  expect(lockedState(null)).toStrictEqual({ status: "create" });
});

test("a key kept in this browser opens the vault", () => {
  expect(stateAfterLoading(loading, vaultKey, dek)).toStrictEqual({
    status: "open",
    vaultKey,
    dek,
  });
});

test("a recovery kit on screen is never replaced", () => {
  const showingKit: VaultState = { status: "show-kit", vaultKey, dek, kit };
  expect(stateAfterLoading(showingKit, vaultKey, dek)).toBe(showingKit);
  expect(stateAfterLoading(showingKit, vaultKey, undefined)).toBe(showingKit);
});
