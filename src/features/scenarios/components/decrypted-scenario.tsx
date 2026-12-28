"use client";
import { decryptScenario } from "@/features/scenarios/scenario-cipher";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

import { ScenarioEditor } from "./scenario-editor";

/** Opens in the browser the scenario and the tax file sent encrypted by the page, then edits the scenario. */
export function DecryptedScenario({
  id,
  taxFile,
  ciphertext,
}: {
  id: string;
  taxFile: string | null;
  ciphertext: string;
}) {
  const opened = useDecrypted(`${taxFile}|${ciphertext}`, async (key, userId) => ({
    scenario: await decryptScenario({ id, ciphertext }, key, userId),
    baseAnswers: await decryptTaxFile(taxFile, key, userId),
  }));
  if (!opened) return null;
  return (
    <ScenarioEditor
      id={id}
      initial={opened.scenario}
      savedCiphertext={ciphertext}
      baseAnswers={opened.baseAnswers}
    />
  );
}
