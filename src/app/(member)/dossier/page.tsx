import { requireSession } from "@/features/auth/session";
import { hasPasswordAccount, getVaultKey, getTaxFile } from "@/features/vault/queries";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { EncryptedTaxFile } from "@/features/tax-file/components/tax-file-editor";

export const metadata = { title: "Mon dossier" };

export default async function TaxFilePage() {
  const { user } = await requireSession();
  const [vaultKey, hasPassword, taxFile] = await Promise.all([getVaultKey(user.id), hasPasswordAccount(user.id), getTaxFile(user.id)]);
  return (
    <>
      <SiteHeader user={user} />
      <main className="page-container flex-1 pt-6 pb-24">
        <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
          <EncryptedTaxFile ciphertext={taxFile} />
        </VaultGate>
      </main>
    </>
  );
}
