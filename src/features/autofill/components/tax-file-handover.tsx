"use client";
import { useEffect, useMemo } from "react";

import { EmptyMessage } from "@/components/ui/empty-message";
import { TextLink } from "@/components/ui/text-link";
import { EXTENSION_ID } from "@/config/extension";
import { toExtensionMessage } from "@/features/autofill/extension-message";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

/**
 * Opens the tax file in the browser and hands its boxes to our extension, and to no other. The extension opened this
 * page and closes it: what is written here only shows when the member has something to do.
 */
export function TaxFileHandover({ ciphertext }: { ciphertext: string }) {
  const answers = useDecrypted(ciphertext, (key, userId) =>
    decryptTaxFile(ciphertext, key, userId),
  );
  const message = useMemo(() => answers && toExtensionMessage(answers), [answers]);

  useEffect(() => {
    if (!message) return;
    // `chrome.runtime` is missing when the extension is not installed
    window.chrome?.runtime?.sendMessage(EXTENSION_ID, message, () => void chrome.runtime.lastError);
  }, [message]);

  if (message === undefined) return null;
  return (
    <EmptyMessage>
      {message ? (
        "Votre dossier est ouvert. Retournez sur le simulateur et cliquez sur « Remplir la page » dans l’extension."
      ) : (
        <>
          Une case de votre dossier est à corriger.{" "}
          <TextLink href="/dossier">Ouvrir mon dossier</TextLink>
        </>
      )}
    </EmptyMessage>
  );
}
