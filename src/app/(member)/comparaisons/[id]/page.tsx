import { notFound } from "next/navigation";

import { requireSession } from "@/features/auth/session";
import { DecryptedScenario } from "@/features/scenarios/components/decrypted-scenario";
import { getScenario } from "@/features/scenarios/queries";
import { getTaxFile } from "@/features/tax-file/queries";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { hasPasswordAccount, getVaultKey } from "@/features/vault/queries";

export const metadata = { title: "Comparaison" };

export default async function ScenarioPage({ params }: PageProps<"/comparaisons/[id]">) {
  const { user } = await requireSession();
  const { id } = await params;
  const [vaultKey, hasPassword, taxFile, scenario] = await Promise.all([
    getVaultKey(user.id),
    hasPasswordAccount(user.id),
    getTaxFile(user.id),
    getScenario(user.id, id),
  ]);
  if (!scenario) notFound();
  return (
    <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
      <DecryptedScenario id={id} taxFile={taxFile} ciphertext={scenario.ciphertext} />
    </VaultGate>
  );
}
