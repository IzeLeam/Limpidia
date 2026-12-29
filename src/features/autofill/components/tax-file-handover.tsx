"use client";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { EmptyMessage } from "@/components/ui/empty-message";
import { TextLink } from "@/components/ui/text-link";
import { EXTENSION_ID } from "@/config/extension";
import { type TaxFileMessage, toExtensionMessage } from "@/features/autofill/extension-message";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

/** Whether the extension was waiting for the tax file. */
async function sendToExtension(message: TaxFileMessage): Promise<boolean> {
  try {
    // `chrome.runtime` is missing when the extension is not installed
    return (await window.chrome?.runtime?.sendMessage(EXTENSION_ID, message)) === true;
  } catch {
    return false;
  }
}

/**
 * Opens the tax file in the browser and hands its boxes to our extension, and to no other. The extension then shows
 * the simulator again. `isAutomatic`: without waiting for the member, who did not ask to see this page.
 */
export function TaxFileHandover({
  ciphertext,
  isAutomatic,
}: {
  ciphertext: string;
  isAutomatic: boolean;
}) {
  const [isReceived, setIsReceived] = useState<boolean>();
  const answers = useDecrypted(ciphertext, (key, userId) =>
    decryptTaxFile(ciphertext, key, userId),
  );
  const message = useMemo(() => answers && toExtensionMessage(answers), [answers]);

  useEffect(() => {
    if (isAutomatic && message) void sendToExtension(message).then(setIsReceived);
  }, [isAutomatic, message]);

  if (message === undefined) return null;
  if (message === null)
    return (
      <EmptyMessage>
        Une case de votre dossier est à corriger.{" "}
        <TextLink href="/dossier">Ouvrir mon dossier</TextLink>
      </EmptyMessage>
    );
  if (isReceived === false)
    return (
      <EmptyMessage>
        Retournez sur l’onglet du simulateur et cliquez sur « Remplir la page » dans l’extension.
      </EmptyMessage>
    );
  if (isAutomatic) return null;
  return (
    <Button variant="primary" onClick={() => sendToExtension(message).then(setIsReceived)}>
      Retourner au simulateur
    </Button>
  );
}
