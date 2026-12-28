import { Button, ButtonLink } from "@/components/ui/button";
import { type Question } from "@/features/guide/questions/question";
import { balanceLabel, hasPrepaidTax } from "@/features/guide/tax-labels";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { EstimateNotes } from "@/features/tax-statement/components/estimate-notes";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

import { SceneActions, SceneTitle } from "./guide-scene";
import { NetTaxAmount } from "./net-tax-amount";

const PARAGRAPH = "max-w-[46ch] text-[1.125rem] text-muted";
const CAUTION = "mt-3 max-w-[46ch] text-[15px] text-accent";

function titleFor(result: TaxResult | null) {
  if (result && result.netTax < 0) return "On vous doit de l'argent";
  if (result && Math.round(result.netTax) === 0) return "Pas d'impôt sur le revenu";
  return "Voilà votre impôt";
}

/** The last screen: the result, and the figures left for later. */
export function GuideSummary({
  result,
  taxYear,
  provisionalNote,
  skippedQuestions,
  onGoTo,
  onClose,
}: {
  result: TaxResult | null;
  taxYear: string;
  provisionalNote: string;
  skippedQuestions: Question[];
  onGoTo: (stepId: string) => void;
  onClose: () => void;
}) {
  return (
    <>
      <SceneTitle>{titleFor(result)}</SceneTitle>
      {result ? (
        <Result result={result} taxYear={taxYear} provisionalNote={provisionalNote} />
      ) : (
        <p className="mt-4 max-w-[56ch] text-[1.125rem] text-pretty text-muted">
          Un montant du dossier est à corriger avant de pouvoir calculer l&apos;impôt. Il y est
          signalé.
        </p>
      )}
      {skippedQuestions.length > 0 && (
        <SkippedQuestions questions={skippedQuestions} onGoTo={onGoTo} />
      )}
      <SceneActions>
        <Button type="button" variant="primary" className="h-12 min-w-[150px]" onClick={onClose}>
          Ouvrir mon dossier
        </Button>
        {result && (
          <ButtonLink href="/comparaisons" className="h-12" onClick={onClose}>
            Tester une idée
          </ButtonLink>
        )}
      </SceneActions>
    </>
  );
}

function Result({
  result,
  taxYear,
  provisionalNote,
}: {
  result: TaxResult;
  taxYear: string;
  provisionalNote: string;
}) {
  const { netTax, balance, socialLevies } = result;
  return (
    <div className="mt-8">
      <NetTaxAmount result={result} from={0} className="mb-3.5 text-[clamp(3.75rem,9vw,7rem)]" />
      <p className={PARAGRAPH}>
        {netTax < 0
          ? `de crédits d'impôt restitués en ${taxYear}`
          : `d'impôt sur le revenu estimé pour ${taxYear}`}
        {Math.round(netTax) > 0 && `, soit ${formatEuros(netTax / 12)} par mois en moyenne`}.
      </p>
      {hasPrepaidTax(result) && (
        <p className={PARAGRAPH}>
          <strong className={cn(balance < 0 ? "text-favorable" : "text-foreground")}>
            {balanceLabel(result)}
          </strong>
        </p>
      )}
      {socialLevies > 0 && (
        <p className={PARAGRAPH}>
          S&apos;y ajoutent {formatEuros(socialLevies)} de prélèvements sociaux sur vos loyers et
          placements.
        </p>
      )}
      {provisionalNote && <p className={CAUTION}>{provisionalNote}</p>}
      <EstimateNotes result={result} className={CAUTION} />
    </div>
  );
}

function SkippedQuestions({
  questions,
  onGoTo,
}: {
  questions: Question[];
  onGoTo: (stepId: string) => void;
}) {
  return (
    <div className="mt-10 border-t border-rule pt-5">
      <h2 className="heading text-[1.375rem]">À compléter quand vous aurez les chiffres</h2>
      {questions.map((question) => (
        <button
          key={question.id}
          type="button"
          className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 border-b border-line py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          onClick={() => onGoTo(question.id)}
        >
          <span>{question.name}</span>
          <span className="font-semibold underline decoration-rule underline-offset-4 transition-colors hover:decoration-foreground">
            Compléter
          </span>
          <small className="text-[14px] text-muted">{question.where}</small>
        </button>
      ))}
    </div>
  );
}
