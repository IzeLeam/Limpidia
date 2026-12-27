import Link from "next/link";
import { requireSession } from "@/features/auth/session";
import { hasPasswordAccount, getVaultKey, getTaxFile, listScenarios } from "@/features/vault/queries";
import { CURRENT_SEASON, getOffer } from "@/features/billing/billing";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { PageHeader } from "@/components/layout/page-header";
import { VaultGate } from "@/features/vault/components/vault-gate";
import { ScenarioList } from "@/features/scenarios/components/scenario-list";

export const metadata = { title: "Comparaisons" };

export default async function ScenariosPage({ searchParams }: PageProps<"/comparaisons">) {
  const { user } = await requireSession();
  const [vaultKey, hasPassword, taxFile, scenarios, offer] = await Promise.all([
    getVaultKey(user.id), hasPasswordAccount(user.id), getTaxFile(user.id), listScenarios(user.id), getOffer(user.id),
  ]);
  const { merci } = await searchParams; // retour d'un paiement confirmé

  return (
    <>
      <SiteHeader user={user} />
      <main className="simu page-container flex-1 pt-6 pb-24">
        {merci && offer.hasAccess && (
          <p role="status" className="mb-8 border-y border-rule py-4 text-[17px]">
            <strong className="font-semibold">Merci, Plus est ouvert pour la saison {CURRENT_SEASON}.</strong> Créez une comparaison, ou préparez votre <Link href="/declaration" className="text-link">déclaration</Link>.
          </p>
        )}
        <PageHeader title="Comparaisons" text="Changez une case et voyez l’écart. Votre dossier, lui, ne bouge pas." />
        <VaultGate userId={user.id} vaultKey={vaultKey} hasPassword={hasPassword}>
          <ScenarioList taxFile={taxFile} scenarios={scenarios} offer={offer} />
        </VaultGate>
      </main>
    </>
  );
}
