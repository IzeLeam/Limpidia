import { storeKey } from "./browser-key-store";
import { createVaultKey, unlockKey } from "./crypto";
import { fetchVaultKey, sendVaultKey } from "./vault-key-api";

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
  await sendVaultKey(created.vaultKey);
  await storeKey(userId, created.dek);
  return created.kit;
}
