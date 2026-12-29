import { getSession } from "@/features/auth/session";
import { TaxFileReading } from "@/features/autofill/components/tax-file-reading";
import { hasPlusAccess } from "@/features/billing/purchases";
import { getTaxFile } from "@/features/tax-file/queries";

export const metadata = { title: "Lecture du dossier", robots: { index: false } };

/**
 * Loaded by the extension in a document that nobody sees: it has no key of its own to read the tax file. The only page
 * that can be framed, and only by the extension (next.config.ts). It asks for nothing, so there is nothing to trick
 * the member into.
 */
export default async function TaxFileReadingPage() {
  const session = await getSession();
  const canRead = !!session && (await hasPlusAccess(session.user.id));
  const ciphertext = canRead ? await getTaxFile(session.user.id) : null;
  return <TaxFileReading userId={session?.user.id} ciphertext={ciphertext} />;
}
