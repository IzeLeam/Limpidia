import { WorkspaceColumns } from "@/components/layout/workspace";
import { TextLink } from "@/components/ui/text-link";
import { MAX_SCENARIOS } from "@/config/limits";
import { CheckoutButton } from "@/features/billing/components/checkout-button";
import { PlusPlan } from "@/features/billing/components/plus-plan";
import type { Offer } from "@/features/billing/offer";
import { summarizeScenarios, type OpenScenario } from "@/features/scenarios/summarize-scenarios";
import { type Answers } from "@/features/tax-form/answers";

import { IdeasPreview } from "./ideas-preview";
import { NewScenarioForm } from "./new-scenario-form";
import { ScenarioTable } from "./scenario-table";

/** The member's scenarios, under the form that creates one, or under the Plus offer for those who cannot. */
export function ScenarioList({
  baseAnswers,
  scenarios,
  hasTaxFile,
  offer,
}: {
  baseAnswers: Answers;
  scenarios: OpenScenario[];
  hasTaxFile: boolean;
  offer: Offer;
}) {
  const { baseTotal, summaries } = summarizeScenarios(baseAnswers, scenarios);
  return (
    <>
      {!hasTaxFile && (
        <p className="mb-6 text-[17px]">
          Votre dossier est encore vide :{" "}
          <TextLink href="/dossier">remplissez-le d&apos;abord</TextLink>.
        </p>
      )}

      {offer.hasAccess ? (
        <div className="border-t border-rule pt-8">
          {scenarios.length < MAX_SCENARIOS ? (
            <NewScenarioForm withSuggestions={scenarios.length === 0} />
          ) : (
            <p className="text-sm text-muted">
              Limite de {MAX_SCENARIOS} comparaisons atteinte : supprimez-en une pour en créer
              d&apos;autres.
            </p>
          )}
        </div>
      ) : (
        <WorkspaceColumns>
          <IdeasPreview baseAnswers={baseAnswers} />
          <PlusPlan title="Comparez avec Plus" offer={offer}>
            <CheckoutButton discount={offer.earlySupporter?.discount} />
          </PlusPlan>
        </WorkspaceColumns>
      )}

      {summaries.length > 0 && <ScenarioTable baseTotal={baseTotal} summaries={summaries} />}
    </>
  );
}
