import { callApi } from "@/lib/api-client";

import type { VaultKey } from "./crypto";

/** `userId`: the name under which this browser keeps the opened key. `vaultKey` is null before the first visit. */
export const fetchVaultKey = () =>
  callApi<{ userId: string; vaultKey: VaultKey | null }>("/api/vault-key", {
    method: "GET",
    fallback: "Connexion perdue. Réessayez.",
  });

const NOT_SAVED = "Enregistrement de la clé impossible. Réessayez.";

/** Refused when the member already has a key, created in another tab for instance. */
export const sendNewKey = (vaultKey: VaultKey) =>
  callApi("/api/vault-key", { method: "POST", body: vaultKey, fallback: NOT_SAVED });

export const sendRewrappedKey = (vaultKey: VaultKey) =>
  callApi("/api/vault-key", { method: "PUT", body: vaultKey, fallback: NOT_SAVED });

/** Deletes the key and everything it encrypted. */
export const deleteVaultData = () =>
  callApi("/api/vault-key", { method: "DELETE", fallback: "Suppression impossible. Réessayez." });
