"use client";
import { createContext, useContext, useEffect, useEffectEvent, useState } from "react";

type Vault = { dek: CryptoKey; userId: string; onKeyLost: () => void };

export const VaultContext = createContext<Vault | null>(null);

/** The opened vault of the member. Only under `<VaultGate>`. */
export function useVault() {
  const vault = useContext(VaultContext);
  if (!vault) throw new Error("useVault outside of <VaultGate>");
  return vault;
}

/**
 * Decrypts in the browser what the server page passed as `source`; undefined until it is done.
 * A failure means that the key kept here is no longer the right one (started over elsewhere): the gate asks for
 * the secret again.
 * shortcut: a damaged block also asks for the secret, without another message; tell them apart if it ever happens.
 */
export function useDecrypted<T>(
  source: unknown,
  decrypt: (dek: CryptoKey, userId: string) => Promise<T>,
) {
  const { dek, userId, onKeyLost } = useVault();
  const [decrypted, setDecrypted] = useState<{ source: unknown; value: T }>();
  // `decrypt` is a new function on every render: only `source` and the key say when to start again
  const decryptSource = useEffectEvent(() => decrypt(dek, userId));
  const reportKeyLost = useEffectEvent(onKeyLost);

  useEffect(() => {
    let active = true;
    decryptSource().then(
      (value) => active && setDecrypted({ source, value }),
      () => active && reportKeyLost(),
    );
    return () => {
      active = false;
    };
  }, [dek, userId, source]);

  return decrypted?.source === source ? decrypted?.value : undefined;
}
