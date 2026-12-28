import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { PanelNote } from "@/components/ui/panel-text";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { parseAmount, type Answers } from "@/features/tax-form/answers";
import { officialFields } from "@/features/tax-form/declaration-lines";
import { validateAnswers } from "@/features/tax-form/validation";
import { formatEuros } from "@/lib/format";

/**
 * For the administrator only. The browser posts the boxes to the official simulator, which answers in a new tab:
 * nothing goes through our server, and the official site is only called on a click.
 */
export function OfficialSimulatorForm({ answers }: { answers: Answers }) {
  const { disabledBoxes, result, taxParameters } = validateAnswers(answers);
  const hasBirthYears = (["0DA", "0DB"] as const).every(
    (code) => disabledBoxes.has(code) || parseAmount(answers[code]) > 0,
  );
  if (!result)
    return (
      <Frame>
        <p className="mt-2 text-muted">Corrigez d’abord les cases en erreur dans le dossier.</p>
      </Frame>
    );
  if (!hasBirthYears)
    return (
      <Frame>
        <p className="mt-2 text-muted">
          Le site officiel exige l’année de naissance de chaque déclarant (0DA, 0DB). Ajoutez-la au
          dossier.
        </p>
      </Frame>
    );

  return (
    <Frame>
      <form
        method="post"
        target="_blank"
        action={`https://simulateur-ir-ifi.impots.gouv.fr/cgi-bin/calc-${result.taxYear}.cgi`}
      >
        {officialFields(answers, disabledBoxes).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <p className="mt-2">
          Chez nous : impôt {formatEuros(result.netTax)}, {describeBalance(result)}.
        </p>
        {taxParameters.officialSiteTaxYear && (
          <ExpectedOfficialTax answers={answers} taxYear={taxParameters.officialSiteTaxYear} />
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button name="simplifie" value="1">
            Modèle simplifié
          </Button>
          <Button>Modèle complet</Button>
        </div>
        <PanelNote>
          Vos montants partent sur le site des impôts, sans votre nom ni votre e-mail.
        </PanelNote>
      </form>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <section className="mt-12 border-t border-line pt-6">
      <h2 className="heading text-2xl">Comparer au simulateur officiel</h2>
      {children}
    </section>
  );
}

const describeBalance = ({ balance }: TaxResult) =>
  balance >= 0 ? `reste à payer ${formatEuros(balance)}` : `remboursement ${formatEuros(-balance)}`;

/** What the official site should show with the rules of the year it still applies. It takes off the flat-rate instalment already paid (2CK). */
function ExpectedOfficialTax({ answers, taxYear }: { answers: Answers; taxYear: string }) {
  const { result } = validateAnswers({ ...answers, taxYear });
  if (!result) return null;
  return (
    <p className="mt-2">
      Le site officiel applique encore les règles de {taxYear}. Il devrait donc afficher un impôt de{" "}
      <strong>{formatEuros(result.netTax - parseAmount(answers["2CK"]))}</strong>.
    </p>
  );
}
