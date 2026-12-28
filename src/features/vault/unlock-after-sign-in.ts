import { storeKey } from "./browser-key-store";
import { createVaultKey, unlockKey } from "./crypto";
import { fetchVaultKey, sendNewKey } from "./vault-key-api";

/**
 * Right after a sign-in with a password: opens the data key with it, or creates the key on the first visit.
 * Returns the recovery kit to show when it was just created. Rejects on failure: the vault gate of the member
 * pages then asks for the secret again.
 */
export async function unlockAfterSignIn(password: string): Promise<string | null> {
  const { userId, vaultKey } = await fetchVaultKey();
  if (vaultKey) {
    await storeKey(userId, await unlockKey(vaultKey, password));
    return null;
  }
  const created = await createVaultKey(password);
  await sendNewKey(created.vaultKey);
  // Without IndexedDB (private browsing) the key is not kept, but the kit must be shown: it exists only here
  await storeKey(userId, created.dek).catch(() => undefined);
  return created.kit;
}
