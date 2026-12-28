import { callApi } from "@/lib/api-client";

import type { VaultKey } from "./crypto";

/** `userId`: the name under which this browser keeps the opened key. `vaultKey` is null before the first visit. */
export const fetchVaultKey = () =>
  callApi<{ userId: string; vaultKey: VaultKey | null }>("/api/vault-key", {
    method: "GET",
    fallback: "Connexion perdue. Réessayez.",
  });

export const sendVaultKey = (vaultKey: VaultKey) =>
  callApi("/api/vault-key", {
    method: "PUT",
    body: vaultKey,
    fallback: "Enregistrement de la clé impossible. Réessayez.",
  });

/** Deletes the key and everything it encrypted. */
export const deleteVaultData = () =>
  callApi("/api/vault-key", { method: "DELETE", fallback: "Suppression impossible. Réessayez." });
