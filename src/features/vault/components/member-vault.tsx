import type { ReactNode } from "react";

import { getVaultKey, hasPasswordAccount } from "@/features/vault/queries";

import { VaultGate } from "./vault-gate";

/** Around what a member page decrypts. `title`: the page's title while it is locked, for a page that has none yet. */
export async function MemberVault({
  userId,
  title,
  children,
}: {
  userId: string;
  title?: string;
  children: ReactNode;
}) {
  const [vaultKey, hasPassword] = await Promise.all([
    getVaultKey(userId),
    hasPasswordAccount(userId),
  ]);
  return (
    <VaultGate userId={userId} vaultKey={vaultKey} hasPassword={hasPassword} title={title}>
      {children}
    </VaultGate>
  );
}
