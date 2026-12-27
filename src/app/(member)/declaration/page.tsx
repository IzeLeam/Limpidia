import { requireSession } from "@/features/auth/session";
import { hasPasswordAccount, getVaultKey, getTaxFile } from "@/features/vault/queries";
import { getOffer } from "@/features/billing/billing";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { PageHeader } from "@/components/layout/page-header";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { EncryptedDeclaration } from "@/features/declaration/components/declaration-checklist";

export const metadata = { title: "Déclaration" };

export default async function DeclarationPage() {
  const { user } = await requireSession();
  const [vaultKey, hasPassword, taxFile, offer] = await Promise.all([getVaultKey(user.id), hasPasswordAccount(user.id), getTaxFile(user.id), getOffer(user.id)]);
  return (
    <>
      <SiteHeader user={user} />
      <main className="simu page-container flex-1 pt-6 pb-24">
        <PageHeader title="Déclaration" text="Les cases de votre dossier, à recopier sur impots.gouv.fr." />
        <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
          <EncryptedDeclaration ciphertext={taxFile} offer={offer} admin={user.role === "admin"} />
        </VaultGate>
      </main>
    </>
  );
}
