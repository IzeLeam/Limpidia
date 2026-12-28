import { decrypt, encrypt, scenarioContext } from "@/features/vault/crypto";

import { readStoredScenario, type StoredScenario } from "./stored-scenario";

export const decryptScenario = async (
  { id, ciphertext }: { id: string; ciphertext: string },
  key: CryptoKey,
  userId: string,
): Promise<StoredScenario> =>
  readStoredScenario(await decrypt(key, ciphertext, scenarioContext(userId, id)));

/** The id is part of what is encrypted: one scenario cannot be passed off as another. */
export const encryptScenario = (
  id: string,
  scenario: StoredScenario,
  key: CryptoKey,
  userId: string,
) => encrypt(key, scenario, scenarioContext(userId, id));
