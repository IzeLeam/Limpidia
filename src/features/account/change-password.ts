import { authErrorMessage } from "@/features/auth/auth-errors";
import { rewrapKey, type VaultKey } from "@/features/vault/crypto";
import { fetchVaultKey } from "@/features/vault/vault-key-api";
import { ApiError, callApi } from "@/lib/api-client";

/**
 * The data key is wrapped by the password: it is wrapped again with the new one, in the same request as the change
 * (app/api/vault-key/password). Returns the message to show on failure, or null.
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  const stored = await fetchVaultKey().catch(() => null);
  if (!stored) return "Connexion perdue. Réessayez.";

  let rewrappedKey: VaultKey | undefined;
  try {
    if (stored.vaultKey)
      rewrappedKey = await rewrapKey(stored.vaultKey, { secret: currentPassword }, newPassword);
  } catch {
    // Wrong current password, or a key still wrapped by an older one (forgotten, then reset)
    return "Mot de passe actuel incorrect. Si vous l'avez réinitialisé, ouvrez d'abord vos données avec votre kit de secours.";
  }

  try {
    await callApi("/api/vault-key/password", {
      method: "POST",
      body: { currentPassword, newPassword, vaultKey: rewrappedKey },
      fallback: "Une erreur est survenue. Réessayez.",
    });
    return null;
  } catch (error) {
    // With a code, the refusal comes from Better Auth; without, from our API, already worded for the member
    if (error instanceof ApiError && !error.code) return error.message;
    return authErrorMessage(error instanceof ApiError ? error : {});
  }
}
