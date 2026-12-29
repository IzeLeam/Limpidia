"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { EmptyMessage } from "@/components/ui/empty-message";
import { TextLink } from "@/components/ui/text-link";
import { EXTENSION_ID } from "@/config/extension";
import { toExtensionMessage } from "@/features/autofill/extension-message";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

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
  const [isUnanswered, setIsUnanswered] = useState(false);
  const answers = useDecrypted(ciphertext, (key, userId) =>
    decryptTaxFile(ciphertext, key, userId),
  );
  const message = useMemo(() => answers && toExtensionMessage(answers), [answers]);

  const send = useCallback(() => {
    // `chrome.runtime` is missing when the extension is not installed
    const runtime = window.chrome?.runtime;
    if (!runtime?.sendMessage) return setIsUnanswered(true);
    runtime.sendMessage(EXTENSION_ID, message, (isReceived?: boolean) => {
      void runtime.lastError; // read, or Chrome reports it
      setIsUnanswered(!isReceived);
    });
  }, [message]);

  useEffect(() => {
    if (isAutomatic && message) send();
  }, [isAutomatic, message, send]);

  if (message === undefined) return null;
  if (message === null)
    return (
      <EmptyMessage>
        Une case de votre dossier est à corriger.{" "}
        <TextLink href="/dossier">Ouvrir mon dossier</TextLink>
      </EmptyMessage>
    );
  if (isUnanswered)
    return (
      <EmptyMessage>
        Retournez sur l’onglet du simulateur et cliquez sur « Remplir la page » dans l’extension.
      </EmptyMessage>
    );
  if (isAutomatic) return null;
  return (
    <Button variant="primary" onClick={send}>
      Retourner au simulateur
    </Button>
  );
}
