import { PageHeader } from "@/components/layout/page-header";
import { Workspace } from "@/components/layout/workspace";
import { requireSession } from "@/features/auth/session";
import { getOffer } from "@/features/billing/offer";
import { DecryptedDeclaration } from "@/features/declaration/components/decrypted-declaration";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Déclaration" };

export default async function DeclarationPage() {
  const { user } = await requireSession();
  const [taxFile, offer] = await Promise.all([getTaxFile(user.id), getOffer(user.id)]);
  return (
    <Workspace>
      <PageHeader
        title="Déclaration"
        text="Les cases de votre dossier, à reporter sur le site officiel."
      />
      <MemberVault userId={user.id}>
        <DecryptedDeclaration ciphertext={taxFile} offer={offer} />
      </MemberVault>
    </Workspace>
  );
}
