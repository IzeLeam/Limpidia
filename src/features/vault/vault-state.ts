import type { VaultKey } from "./crypto";

/** Where a member page stands: its content shows only in the `open` state. */
export type VaultState =
  | { status: "loading" }
  /** No key on the server yet. */
  | { status: "create" }
  | { status: "unlock"; vaultKey: VaultKey }
  /** Secret forgotten: the recovery kit, or starting over. */
  | { status: "recover"; vaultKey: VaultKey }
  /** Key just created: the kit is shown this one time. */
  | { status: "show-kit"; vaultKey: VaultKey; dek: CryptoKey; kit: string }
  /** `vaultKey` is null when this browser still has a key that was deleted on the server. */
  | { status: "open"; vaultKey: VaultKey | null; dek: CryptoKey };

export const lockedState = (vaultKey: VaultKey | null): VaultState =>
  vaultKey ? { status: "unlock", vaultKey } : { status: "create" };

/**
 * Once this browser's store has been read, on arrival and each time the server sends the key again.
 * A kit on screen stays there: it could never be shown again.
 */
export function stateAfterLoading(
  current: VaultState,
  vaultKey: VaultKey | null,
  dek: CryptoKey | undefined,
): VaultState {
  if (current.status === "show-kit") return current;
  return dek ? { status: "open", vaultKey, dek } : lockedState(vaultKey);
}
