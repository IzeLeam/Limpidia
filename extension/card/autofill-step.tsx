import { Button } from "@/components/ui/button";
import { type TaxFileMessage } from "@/features/autofill/extension-message";
import { type AutofillReport } from "@extension/messages";
import { type SimulatorPage } from "@extension/simulator/simulator-page";

import { Step } from "./step";
import { type Autofill } from "./use-autofill";

const countBoxes = (count: number) => (count > 1 ? `${count} cases` : `${count} case`);

export function AutofillStep({
  page,
  autofill: { state, start, replace, cancel },
}: {
  page: SimulatorPage;
  autofill: Autofill;
}) {
  const startSignedIn = () => start({ isSignedIn: true });
  switch (state.step) {
    case "idle":
      return (
        <Step title="Votre dossier est prêt à reporter.">
          <Button variant="primary" className="w-full" onClick={startSignedIn}>
            Remplir la page
          </Button>
        </Step>
      );
    case "reading":
      return <Step title="Lecture de votre dossier…" />;
    case "waiting":
      return (
        <Step title="Continuez sur Limpidia." detail="La page se remplira ensuite toute seule.">
          <Button className="w-full" onClick={cancel}>
            Annuler
          </Button>
        </Step>
      );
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
    case "done": {
      const { filledCount, missingBoxes } = state.report;
      return (
        <Step title={missingBoxes.length > 0 ? "Il reste des cases à saisir." : "Tout est rempli."}>
          <Progress filledCount={filledCount} boxCount={filledCount + missingBoxes.length} />
          <Report page={page} missingBoxes={missingBoxes} taxFile={state.taxFile} />
          <Button className="mt-5 w-full animate-fade-in" onClick={startSignedIn}>
            Remplir à nouveau
          </Button>
        </Step>
      );
    }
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
  missingBoxes,
  taxFile: { taxYear, officialSiteTaxYear },
}: {
  page: SimulatorPage;
  missingBoxes: AutofillReport["missingBoxes"];
  taxFile: TaxFileMessage;
}) {
  return (
    <div className="mt-4 grid animate-fade-in gap-2">
      <p>Relisez, puis cliquez sur « Valider » en bas de la page.</p>
      {missingBoxes.length > 0 && (
        <p className="text-accent">Absentes de cette page : {missingBoxes.join(", ")}.</p>
      )}
      {officialSiteTaxYear && page.taxYear === taxYear && (
        <p className="text-accent">
          Le simulateur applique encore les règles de {officialSiteTaxYear} : son montant peut
          différer du nôtre.
        </p>
      )}
    </div>
  );
}
