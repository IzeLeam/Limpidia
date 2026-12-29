"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { EmptyMessage } from "@/components/ui/empty-message";
import { TextLink } from "@/components/ui/text-link";
import { RETURN_TO_SIMULATOR, toExtensionMessage } from "@/features/autofill/extension-message";
import { sendToExtension } from "@/features/autofill/send-to-extension";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

/** Leads back to the simulator once the tax file can be read there. It sends no amount: the extension reads them. */
export function ReturnToSimulator({ ciphertext }: { ciphertext: string }) {
  const router = useRouter();
  const [isUnanswered, setIsUnanswered] = useState(false);
  // undefined until the tax file is open
  const isReady = useDecrypted(
    ciphertext,
    async (key, userId) =>
      toExtensionMessage(await decryptTaxFile(ciphertext, key, userId)) !== null,
  );

  async function goBack() {
    if (await sendToExtension(RETURN_TO_SIMULATOR)) router.replace("/dossier");
    else setIsUnanswered(true);
  }

  if (isReady === undefined) return null;
  if (!isReady)
    return (
      <EmptyMessage>
        Une case de votre dossier est à corriger.{" "}
        <TextLink href="/dossier">Ouvrir mon dossier</TextLink>
      </EmptyMessage>
    );
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-8 py-16 text-center">
      <div>
        <h1 className="heading text-4xl lg:text-5xl">Vous êtes connecté</h1>
        <p className="mt-3 text-lg text-muted" aria-live="polite">
          {isUnanswered
            ? "Retournez sur l’onglet du simulateur et cliquez sur « Remplir la page » dans l’extension."
            : "Votre dossier est prêt à reporter."}
        </p>
      </div>
      {!isUnanswered && (
        <Button variant="primary" onClick={goBack}>
          Revenir au simulateur
        </Button>
      )}
    </div>
  );
}
