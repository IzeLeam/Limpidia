import { PageHeader } from "@/components/layout/page-header";
import { Workspace } from "@/components/layout/workspace";
import { requireSession } from "@/features/auth/session";
import { getOffer } from "@/features/billing/offer";
import { DecryptedScenarioList } from "@/features/scenarios/components/decrypted-scenario-list";
import { listScenarios } from "@/features/scenarios/queries";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberTour } from "@/features/tour/components/member-tour";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Comparaisons" };

export default async function ScenariosPage() {
  const { user } = await requireSession();
  const [taxFile, scenarios, offer] = await Promise.all([
    getTaxFile(user.id),
    listScenarios(user.id),
    getOffer(user.id),
  ]);

  return (
    <Workspace>
      <PageHeader title="Comparaisons" />
      <MemberVault userId={user.id}>
        <DecryptedScenarioList taxFile={taxFile} scenarios={scenarios} offer={offer} />
        <MemberTour userId={user.id} />
      </MemberVault>
    </Workspace>
  );
}
