import { redirect } from "next/navigation";

import { requireSession } from "@/features/auth/session";
import { ReturnToSimulator } from "@/features/autofill/components/return-to-simulator";
import { hasPlusAccess } from "@/features/billing/purchases";
import { EmptyDeclaration } from "@/features/declaration/components/empty-declaration";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Extension" };

/** Where the extension sends a member who has something to do first: sign in, or unlock their tax file. */
export default async function ExtensionSignInPage() {
  const { user } = await requireSession();
  if (!(await hasPlusAccess(user.id))) redirect("/tarifs");
  const taxFile = await getTaxFile(user.id);
  return (
    <MemberVault userId={user.id} title="Extension">
      {taxFile ? <ReturnToSimulator ciphertext={taxFile} /> : <EmptyDeclaration />}
    </MemberVault>
  );
}
