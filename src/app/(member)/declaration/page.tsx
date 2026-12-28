import { PageHeader } from "@/components/layout/page-header";
import { Workspace } from "@/components/layout/workspace";
import { requireSession } from "@/features/auth/session";
import { getOffer } from "@/features/billing/offer";
import { DecryptedDeclaration } from "@/features/declaration/components/decrypted-declaration";
import { getTaxFile } from "@/features/tax-file/queries";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { hasPasswordAccount, getVaultKey } from "@/features/vault/queries";

export const metadata = { title: "Déclaration" };

export default async function DeclarationPage() {
  const { user } = await requireSession();
  const [vaultKey, hasPassword, taxFile, offer] = await Promise.all([
    getVaultKey(user.id),
    hasPasswordAccount(user.id),
    getTaxFile(user.id),
    getOffer(user.id),
  ]);
  return (
    <Workspace>
      <PageHeader
        title="Déclaration"
        text="Les cases de votre dossier, à recopier sur impots.gouv.fr."
      />
      <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
        <DecryptedDeclaration ciphertext={taxFile} offer={offer} isAdmin={user.role === "admin"} />
      </VaultGate>
    </Workspace>
  );
}
