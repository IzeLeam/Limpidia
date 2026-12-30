"use client";
import { WorkspaceColumns } from "@/components/layout/workspace";
import { AutofillSection } from "@/features/autofill/components/autofill-section";
import { CheckoutButton } from "@/features/billing/components/checkout-button";
import { PlusPlan } from "@/features/billing/components/plus-plan";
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
  const content = (
    <div>
      <AutofillSection taxYear={String(answers.taxYear)} />
      <DeclarationList lines={lines} answers={answers} hasPlus={offer.hasAccess} />
    </div>
  );
  // Beyond, the amounts are too far from their boxes
  if (offer.hasAccess) return <div className="max-w-5xl">{content}</div>;
  return (
    <WorkspaceColumns>
      {content}
      <PlusPlan title="Déclarez avec Plus" offer={offer}>
        <CheckoutButton discount={offer.launchOffer?.discount} />
      </PlusPlan>
    </WorkspaceColumns>
  );
}
