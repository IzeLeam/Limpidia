import { redirect } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { requireSession } from "@/features/auth/session";
import { TaxFileHandover } from "@/features/autofill/components/tax-file-handover";
import { hasPlusAccess } from "@/features/billing/purchases";
import { EmptyDeclaration } from "@/features/declaration/components/empty-declaration";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Remplissage" };

/**
 * Opened by the extension, which has no key of its own to read the tax file: in the background for a member already
 * signed in, or with `?connexion` at the end of a sign-in, where the member sees that it worked before going back.
 */
export default async function AutofillPage({ searchParams }: PageProps<"/remplissage">) {
  const { user } = await requireSession();
  if (!(await hasPlusAccess(user.id))) redirect("/tarifs");
  const taxFile = await getTaxFile(user.id);
  const isAfterSignIn = (await searchParams).connexion !== undefined;
  return (
    <>
      {!isAfterSignIn && (
        <PageHeader
          title="Remplissage"
          text="Votre dossier passe de cette page à l’extension, sans sortir de votre navigateur."
        />
      )}
      <MemberVault userId={user.id} title={isAfterSignIn ? "Vous êtes connecté" : undefined}>
        {taxFile ? (
          <TaxFileHandover ciphertext={taxFile} isAutomatic={!isAfterSignIn} />
        ) : (
          <EmptyDeclaration />
        )}
      </MemberVault>
    </>
  );
}
