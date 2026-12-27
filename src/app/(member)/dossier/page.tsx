import { requireSession } from "@/features/auth/session";
import { EncryptedTaxFile } from "@/features/tax-file/components/tax-file-editor";
import { getTaxFile } from "@/features/tax-file/queries";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { hasPasswordAccount, getVaultKey } from "@/features/vault/queries";

export const metadata = { title: "Mon dossier" };

export default async function TaxFilePage() {
  const { user } = await requireSession();
  const [vaultKey, hasPassword, taxFile] = await Promise.all([
    getVaultKey(user.id),
    hasPasswordAccount(user.id),
    getTaxFile(user.id),
  ]);
  return (
    <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
      <EncryptedTaxFile ciphertext={taxFile} />
    </VaultGate>
  );
}
