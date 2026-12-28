"use client";
import type { Offer } from "@/features/billing/offer";
import { decryptScenario } from "@/features/scenarios/scenario-cipher";
import { decryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { useDecrypted } from "@/features/vault/vault-context";

import { ScenarioList } from "./scenario-list";

/** Opens in the browser the scenarios and the tax file sent encrypted by the page, then lists them. */
export function DecryptedScenarioList({
  taxFile,
  scenarios,
  offer,
}: {
  taxFile: string | null;
  scenarios: { id: string; ciphertext: string }[];
  offer: Offer;
}) {
  const opened = useDecrypted(scenarios, async (key, userId) => ({
    baseAnswers: await decryptTaxFile(taxFile, key, userId),
    scenarios: await Promise.all(
      scenarios.map(async (scenario) => ({
        id: scenario.id,
        ...(await decryptScenario(scenario, key, userId)),
      })),
    ),
  }));
  if (!opened) return null;
  return <ScenarioList {...opened} hasTaxFile={taxFile !== null} offer={offer} />;
}
