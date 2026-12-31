import { notFound } from "next/navigation";

import { requireSession } from "@/features/auth/session";
import { DecryptedScenario } from "@/features/scenarios/components/decrypted-scenario";
import { getScenario } from "@/features/scenarios/queries";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberTour } from "@/features/tour/components/member-tour";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Comparaison" };

export default async function ScenarioPage({ params }: PageProps<"/comparaisons/[id]">) {
  const { user } = await requireSession();
  const { id } = await params;
  const [taxFile, scenario] = await Promise.all([getTaxFile(user.id), getScenario(user.id, id)]);
  if (!scenario) notFound();
  return (
    <MemberVault userId={user.id} title="Comparaison">
      <DecryptedScenario id={id} taxFile={taxFile} ciphertext={scenario.ciphertext} />
      <MemberTour userId={user.id} />
    </MemberVault>
  );
}
