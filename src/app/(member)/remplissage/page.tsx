import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { requireSession } from "@/features/auth/session";
import { TaxFileHandover } from "@/features/autofill/components/tax-file-handover";
import { hasPlusAccess } from "@/features/billing/purchases";
import { EmptyDeclaration } from "@/features/declaration/components/empty-declaration";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Remplissage" };

/** Opened by the extension, which has no key of its own to read the tax file. */
export default async function AutofillPage() {
  const { user } = await requireSession();
  if (!(await hasPlusAccess(user.id))) redirect("/tarifs");
  const taxFile = await getTaxFile(user.id);
  return (
    <>
      <PageHeader
        title="Remplissage"
        text="Votre dossier passe de cette page à l’extension, sans sortir de votre navigateur."
      />
      <MemberVault userId={user.id}>
        {taxFile ? <TaxFileHandover ciphertext={taxFile} /> : <EmptyDeclaration />}
      </MemberVault>
    </>
  );
}
