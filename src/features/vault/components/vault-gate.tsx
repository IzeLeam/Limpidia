"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { forgetKeys, loadKey, storeKey } from "@/features/vault/browser-key-store";
import type { NewVault, VaultKey } from "@/features/vault/crypto";
import { VaultContext } from "@/features/vault/vault-context";
import { lockedState, stateAfterLoading, type VaultState } from "@/features/vault/vault-state";

import { CreateVaultForm } from "./create-vault-form";
import { RecoverForm } from "./recover-form";
import { RecoveryKit } from "./recovery-kit";
import { UnlockForm } from "./unlock-form";

/**
 * Around the content of the member pages: shows it once the data key is open in this browser.
 * `hasPassword`: the key opens with the sign-in password; otherwise (Google account), with a passphrase.
 */
export function VaultGate({
  userId,
  vaultKey: serverKey,
  hasPassword,
  title,
  children,
}: {
  userId: string;
  vaultKey: VaultKey | null;
  hasPassword: boolean;
  /** For screen readers, on a page whose own title comes with its content. */
  title?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [state, setState] = useState<VaultState>({ status: "loading" });

  useEffect(() => {
    loadKey(userId)
      .catch(() => undefined)
      .then((dek) => setState((current) => stateAfterLoading(current, serverKey, dek)));
  }, [userId, serverKey]);

  // Without IndexedDB (private browsing), the secret is asked again on every page
  const keepKey = (dek: CryptoKey) => storeKey(userId, dek).catch(() => undefined);

  async function showKit(vault: NewVault) {
    await keepKey(vault.dek);
    setState({ status: "show-kit", ...vault });
  }

  async function openVault(dek: CryptoKey, vaultKey: VaultKey) {
    await keepKey(dek);
    setState({ status: "open", vaultKey, dek });
  }

  async function onVaultDeleted() {
    await forgetKeys();
    setState({ status: "create" });
    router.refresh();
  }

  const lockedTitle = title && <h1 className="sr-only">{title}</h1>;

  switch (state.status) {
    case "loading":
      return null;

    case "create":
      return (
        <>
          {lockedTitle}
          <CreateVaultForm hasPassword={hasPassword} onCreated={showKit} />
        </>
      );

    case "unlock":
      return (
        <>
          {lockedTitle}
          <UnlockForm
            vaultKey={state.vaultKey}
            hasPassword={hasPassword}
            onUnlocked={(dek) => openVault(dek, state.vaultKey)}
            onUseKit={() => setState({ ...state, status: "recover" })}
          />
        </>
      );

    case "recover":
      return (
        <>
          {lockedTitle}
          <RecoverForm
            vaultKey={state.vaultKey}
            hasPassword={hasPassword}
            onRecovered={openVault}
            onBack={() => setState({ ...state, status: "unlock" })}
            onDeleted={onVaultDeleted}
          />
        </>
      );

    case "show-kit": {
      const { kit, dek, vaultKey } = state;
      return (
        <>
          {lockedTitle}
          <RecoveryKit kit={kit} onContinue={() => setState({ status: "open", vaultKey, dek })} />
        </>
      );
    }

    case "open": {
      const onKeyLost = () => {
        forgetKeys();
        setState(lockedState(state.vaultKey));
      };
      return (
        <VaultContext.Provider value={{ dek: state.dek, userId, onKeyLost }}>
          {children}
        </VaultContext.Provider>
      );
    }
  }
}
