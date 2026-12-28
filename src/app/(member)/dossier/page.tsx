import { requireSession } from "@/features/auth/session";
import { DecryptedTaxFile } from "@/features/tax-file/components/decrypted-tax-file";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Mon dossier" };

export default async function TaxFilePage() {
  const { user } = await requireSession();
  const taxFile = await getTaxFile(user.id);
  return (
    <MemberVault userId={user.id} title="Mon dossier">
      <DecryptedTaxFile ciphertext={taxFile} />
    </MemberVault>
  );
}
