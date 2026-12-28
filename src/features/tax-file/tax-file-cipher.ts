import { blankAnswers, type Answers } from "@/features/tax-form/answers";
import { sanitizeAnswers } from "@/features/tax-form/stored-answers";
import { decrypt, encrypt, taxFileContext } from "@/features/vault/crypto";

/** Opens a tax file in the browser. A box added to the form since it was saved gets its default value. */
export async function decryptTaxFile(
  ciphertext: string | null,
  key: CryptoKey,
  userId: string,
): Promise<Answers> {
  if (!ciphertext) return blankAnswers();
  return sanitizeAnswers(await decrypt(key, ciphertext, taxFileContext(userId)));
}

export const encryptTaxFile = (answers: Answers, key: CryptoKey, userId: string) =>
  encrypt(key, answers, taxFileContext(userId));
