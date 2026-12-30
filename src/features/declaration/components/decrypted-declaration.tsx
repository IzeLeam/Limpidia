"use client";
import { WorkspaceColumns } from "@/components/layout/workspace";
import { AutofillCard } from "@/features/autofill/components/autofill-card";
import type { Offer } from "@/features/billing/offer";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { declarationLines } from "@/features/tax-form/declaration-lines";
import { validateAnswers } from "@/features/tax-form/validation";
import { useDecrypted } from "@/features/vault/vault-context";

import { DeclarationList } from "./declaration-list";

/** Opens in the browser the tax file sent encrypted by the page, then lists its boxes to copy. */
export function DecryptedDeclaration({
  ciphertext,
  offer,
}: {
  ciphertext: string | null;
  offer: Offer;
}) {
  const answers = useDecrypted(ciphertext, (key, userId) =>
    decryptTaxFile(ciphertext, key, userId),
  );
  if (!answers) return null;
  const lines = ciphertext ? declarationLines(answers, validateAnswers(answers).disabledBoxes) : [];
  return (
    <WorkspaceColumns>
      <DeclarationList lines={lines} answers={answers} hasPlus={offer.hasAccess} />
      <AutofillCard taxYear={String(answers.taxYear)} hasPlus={offer.hasAccess} />
    </WorkspaceColumns>
  );
}
