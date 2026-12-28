import { PageHeader } from "@/components/layout/page-header";
import { Workspace } from "@/components/layout/workspace";
import { TextLink } from "@/components/ui/text-link";
import { requireSession } from "@/features/auth/session";
import { getOffer } from "@/features/billing/offer";
import { CURRENT_SEASON } from "@/features/billing/season";
import { DecryptedScenarioList } from "@/features/scenarios/components/decrypted-scenario-list";
import { listScenarios } from "@/features/scenarios/queries";
import { getTaxFile } from "@/features/tax-file/queries";
import { MemberVault } from "@/features/vault/components/member-vault";

export const metadata = { title: "Comparaisons" };

export default async function ScenariosPage({ searchParams }: PageProps<"/comparaisons">) {
  const { user } = await requireSession();
  const [taxFile, scenarios, offer] = await Promise.all([
    getTaxFile(user.id),
    listScenarios(user.id),
    getOffer(user.id),
  ]);
  const { thanks } = await searchParams; // back from a confirmed payment

  return (
    <Workspace>
      {thanks && offer.hasAccess && (
        <p role="status" className="mb-8 border-y border-rule py-4 text-lg">
          <strong className="font-semibold">
            Merci, Plus est ouvert pour la saison {CURRENT_SEASON}.
          </strong>{" "}
          Créez une comparaison, ou préparez votre{" "}
          <TextLink href="/declaration">déclaration</TextLink>.
        </p>
      )}
      <PageHeader
        title="Comparaisons"
        text="Changez une case et voyez l’écart. Votre dossier, lui, ne bouge pas."
      />
      <MemberVault userId={user.id}>
        <DecryptedScenarioList taxFile={taxFile} scenarios={scenarios} offer={offer} />
      </MemberVault>
    </Workspace>
  );
}
