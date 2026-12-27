import { PageHeader } from "@/components/layout/page-header";
import { requireSession } from "@/features/auth/session";
import { getOffer } from "@/features/billing/billing";
import { EncryptedDeclaration } from "@/features/declaration/components/declaration-checklist";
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
    <div className="simu">
      <PageHeader
        title="Déclaration"
        text="Les cases de votre dossier, à recopier sur impots.gouv.fr."
      />
      <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
        <EncryptedDeclaration ciphertext={taxFile} offer={offer} admin={user.role === "admin"} />
      </VaultGate>
    </div>
  );
}
