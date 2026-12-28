"use client";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

import { TaxFileEditor } from "./tax-file-editor";

/** Opens in the browser the tax file sent encrypted by the page, then edits it. Null: nothing saved yet. */
export function DecryptedTaxFile({ ciphertext }: { ciphertext: string | null }) {
  const answers = useDecrypted(ciphertext, (key, userId) =>
    decryptTaxFile(ciphertext, key, userId),
  );
  if (!answers) return null;
  return <TaxFileEditor initialAnswers={answers} savedCiphertext={ciphertext} />;
}
