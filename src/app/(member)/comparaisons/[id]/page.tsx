import { notFound } from "next/navigation";
import { requireSession } from "@/features/auth/session";
import { hasPasswordAccount, getVaultKey, getScenario, getTaxFile } from "@/features/vault/queries";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { EncryptedScenario } from "@/features/scenarios/components/scenario-editor";

export const metadata = { title: "Comparaison" };

export default async function ScenarioPage({ params }: PageProps<"/comparaisons/[id]">) {
  const { user } = await requireSession();
  const { id } = await params;
  const [vaultKey, hasPassword, taxFile, scenario] = await Promise.all([
    getVaultKey(user.id), hasPasswordAccount(user.id), getTaxFile(user.id), getScenario(user.id, id),
  ]);
  if (!scenario) notFound();
  return (
    <>
      <SiteHeader user={user} />
      <main className="page-container flex-1 pt-6 pb-24">
        <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
          <EncryptedScenario id={id} taxFile={taxFile} ciphertext={scenario.ciphertext} />
        </VaultGate>
      </main>
    </>
  );
}
