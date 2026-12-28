"use client";
import type { Offer } from "@/features/billing/offer";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { declarationLines } from "@/features/tax-form/declaration-lines";
import { validateAnswers } from "@/features/tax-form/validation";
import { useDecrypted } from "@/features/vault/vault-context";

import { DeclarationChecklist } from "./declaration-checklist";
import { DeclarationPreview } from "./declaration-preview";
import { EmptyDeclaration } from "./empty-declaration";
import { OfficialSimulatorForm } from "./official-simulator-form";

/** Opens in the browser the tax file sent encrypted by the page, then lists its boxes to copy. */
export function DecryptedDeclaration({
  ciphertext,
  offer,
  isAdmin,
}: {
  ciphertext: string | null;
  offer: Offer;
  isAdmin: boolean;
}) {
  const answers = useDecrypted(ciphertext, (key, userId) =>
    decryptTaxFile(ciphertext, key, userId),
  );
  if (!answers) return null;
  const lines = ciphertext ? declarationLines(answers, validateAnswers(answers).disabledBoxes) : [];
  return (
    <>
      {!offer.hasAccess && <DeclarationPreview lines={lines} offer={offer} />}
      {offer.hasAccess && lines.length === 0 && <EmptyDeclaration />}
      {offer.hasAccess && lines.length > 0 && (
        <DeclarationChecklist lines={lines} answers={answers} />
      )}
      {isAdmin && ciphertext && <OfficialSimulatorForm answers={answers} />}
    </>
  );
}
