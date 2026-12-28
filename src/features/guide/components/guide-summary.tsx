import { AnimatedAmount } from "@/components/ui/animated-amount";
import { Button, ButtonLink } from "@/components/ui/button";
import { TotalFigure } from "@/components/ui/total-figure";
import { type Question } from "@/features/guide/questions/question";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { EstimateNotes } from "@/features/tax-statement/components/estimate-notes";
import { balanceLabel, hasPrepaidTax } from "@/features/tax-statement/tax-labels";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

import { SceneActions, SceneTitle } from "./guide-scene";

const PARAGRAPH = "max-w-md text-lg text-muted";
const CAUTION = "mt-3 max-w-md text-base text-accent";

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
        <p className="mt-4 max-w-prose text-lg text-pretty text-muted">
          Un montant du dossier est à corriger avant de pouvoir calculer l&apos;impôt. Il y est
          signalé.
        </p>
      )}
      {skippedQuestions.length > 0 && (
        <SkippedQuestions questions={skippedQuestions} onGoTo={onGoTo} />
      )}
      <SceneActions>
        <Button type="button" variant="primary" size="lg" className="min-w-36" onClick={onClose}>
          Ouvrir mon dossier
        </Button>
        {result && (
          <ButtonLink href="/comparaisons" size="lg" onClick={onClose}>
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
      <TotalFigure className="mb-3.5 text-6xl lg:text-8xl">
        <AnimatedAmount value={Math.abs(netTax)} from={0} />
      </TotalFigure>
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
      <h2 className="heading text-2xl">À compléter quand vous aurez les chiffres</h2>
      {questions.map((question) => (
        <button
          key={question.id}
          type="button"
          className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 border-b border-line py-3 text-left"
          onClick={() => onGoTo(question.id)}
        >
          <span>{question.name}</span>
          <span className="font-semibold underline decoration-rule underline-offset-4 transition-colors hover:decoration-foreground">
            Compléter
          </span>
          <small className="text-sm text-muted">{question.where}</small>
        </button>
      ))}
    </div>
  );
}
