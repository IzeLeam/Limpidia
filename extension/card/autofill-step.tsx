import { Button } from "@/components/ui/button";
import { type TaxFileMessage } from "@/features/autofill/extension-message";
import { type AutofillReport } from "@extension/messages";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

import { Step } from "./step";
import { useAutofill } from "./use-autofill";

const countBoxes = (count: number) => (count > 1 ? `${count} cases` : `${count} case`);

export function AutofillStep({ page }: { page: SimulatorPage }) {
  const { state, start, replace, cancel } = useAutofill();
  switch (state.step) {
    case "idle":
      return (
        <Step title="Votre dossier est prêt à reporter.">
          <Button variant="primary" className="w-full" onClick={start}>
            Remplir la page
          </Button>
        </Step>
      );
    case "reading":
      return <Step title="Lecture de votre dossier…" />;
    case "already-typed":
      return (
        <Step
          title="Remplacer votre saisie ?"
          detail={`${countBoxes(state.boxCount)} de cette page ne correspond${state.boxCount > 1 ? "ent" : ""} pas à votre dossier.`}
        >
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={cancel}>Annuler</Button>
            <Button variant="primary" onClick={() => replace(state.taxFile)}>
              Remplacer
            </Button>
          </div>
        </Step>
      );
    case "filling":
      return (
        <Step title="Remplissage en cours…">
          <Progress {...state} />
        </Step>
      );
    case "done":
      return (
        <Step
          title={`${countBoxes(state.report.filledCount)} ${state.report.filledCount > 1 ? "remplies" : "remplie"}.`}
          detail={<Report page={page} report={state.report} taxFile={state.taxFile} />}
        >
          <Button className="w-full" onClick={start}>
            Remplir à nouveau
          </Button>
        </Step>
      );
  }
}

const Progress = ({ filledCount, boxCount }: { filledCount: number; boxCount: number }) => (
  <>
    <div className="h-1 bg-line" aria-hidden>
      <i
        className="block h-full origin-left bg-favorable transition-transform duration-400 ease-out-expo"
        style={{ scale: `${filledCount / boxCount} 1` }}
      />
    </div>
    <p className="mt-3 text-muted tabular-nums" aria-live="off">
      {filledCount} sur {countBoxes(boxCount)}
    </p>
  </>
);

/** What the member must know before they start the official calculation. */
function Report({
  page,
  report: { missingBoxes },
  taxFile: { taxYear, officialSiteTaxYear },
}: {
  page: SimulatorPage;
  report: AutofillReport;
  taxFile: TaxFileMessage;
}) {
  return (
    <>
      Relisez, puis cliquez sur « Valider » en bas de la page.
      {missingBoxes.length > 0 && (
        <span className="mt-2 block text-accent">
          Absentes de cette page : {missingBoxes.join(", ")}.
        </span>
      )}
      {officialSiteTaxYear && page.taxYear === taxYear && (
        <span className="mt-2 block text-accent">
          Le simulateur applique encore les règles de {officialSiteTaxYear} : son montant peut
          différer du nôtre.
        </span>
      )}
    </>
  );
}
