"use client";
import { useEffect, useMemo, useState } from "react";

import { EmptyMessage } from "@/components/ui/empty-message";
import { TextLink } from "@/components/ui/text-link";
import { toExtensionMessage } from "@/features/autofill/extension-message";
import { sendToExtension } from "@/features/autofill/send-to-extension";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

import { ReturnToSimulator } from "./return-to-simulator";

/**
 * Opens the tax file in the browser and hands its boxes to our extension, which then shows the simulator again.
 * `isAutomatic`: at once, for a member who did not ask to see this page.
 */
export function TaxFileHandover({
  ciphertext,
  isAutomatic,
}: {
  ciphertext: string;
  isAutomatic: boolean;
}) {
  const [isReceived, setIsReceived] = useState(true);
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
  if (!isReceived)
    return (
      <EmptyMessage>
        Retournez sur l’onglet du simulateur et cliquez sur « Remplir la page » dans l’extension.
      </EmptyMessage>
    );
  if (isAutomatic) return null;
  return <ReturnToSimulator message={message} onAnswer={setIsReceived} />;
}
