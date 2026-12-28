import { AnimatedAmount } from "@/components/ui/animated-amount";
import { TotalFigure } from "@/components/ui/total-figure";
import { answerInWords, questionEffects } from "@/features/guide/questionnaire";
import { type Choices, type Question } from "@/features/guide/questions/question";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers } from "@/features/tax-form/answers";
import { balanceLabel, hasPrepaidTax, netTaxLabel } from "@/features/tax-statement/tax-labels";
import { cn } from "@/lib/cn";
import { differenceColor, formatDifference } from "@/lib/signed-amount";

/** The total stays in place, the answers write themselves below, each with what it adds to the tax. */
export function GuideStatement({
  questions,
  answers,
  choices,
  result,
  currentStepId,
  isSummary,
  isTaxVisible,
  onGoTo,
}: {
  questions: Question[];
  answers: Answers;
  choices: Choices;
  result: TaxResult | null;
  currentStepId: string;
  isSummary: boolean;
  isTaxVisible: boolean;
  onGoTo: (stepId: string) => void;
}) {
  const effects = questionEffects(answers, questions);
  return (
    // On one column it waits for the summary
    <aside
      className={cn(
        "lg:sticky lg:top-8 lg:-mx-1 lg:block lg:max-h-[calc(100dvh-4rem)] lg:overflow-y-auto lg:px-1",
        isSummary ? "block" : "hidden",
      )}
      aria-label="Votre relevé"
    >
      {isSummary && <h2 className="heading text-2xl">Ce qui compose ce montant</h2>}
      {!isSummary && isTaxVisible && <Total result={result} />}
      {!isSummary && !isTaxVisible && (
        <p className="max-w-2xs font-serif text-xl leading-snug text-muted">
          Votre relevé s&apos;écrira ici, réponse après réponse.
        </p>
      )}
      <ol className="mt-6">
        {questions.map((question, index) => (
          <StatementLine
            key={question.id}
            question={question}
            answer={answerInWords(answers, question, choices)}
            effect={effects[index]}
            isCurrent={question.id === currentStepId}
            onEdit={() => onGoTo(question.id)}
          />
        ))}
      </ol>
    </aside>
  );
}

function Total({ result }: { result: TaxResult | null }) {
  return (
    <div aria-live="polite">
      {result ? (
        <>
          <TotalFigure>
            <AnimatedAmount value={Math.abs(result.netTax)} />
          </TotalFigure>
          <p className="mt-2 text-muted">{netTaxLabel(result)}</p>
          {hasPrepaidTax(result) && <p className="mt-0.5 font-semibold">{balanceLabel(result)}</p>}
        </>
      ) : (
        <p className="mt-2 text-muted">Le calcul reprendra une fois le montant corrigé.</p>
      )}
    </div>
  );
}

function StatementLine({
  question,
  answer,
  effect,
  isCurrent,
  onEdit,
}: {
  question: Question;
  answer: string;
  effect: number | null;
  isCurrent: boolean;
  onEdit: () => void;
}) {
  return (
    <li
      className="animate-write border-t border-line [animation-duration:520ms] first:border-t-rule last:border-b"
      aria-current={isCurrent ? "step" : undefined}
    >
      <button
        type="button"
        className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-2 py-2.5 text-left transition-colors duration-150 hover:bg-accent-wash"
        onClick={onEdit}
        title="Modifier cette réponse"
      >
        <span className={cn(isCurrent && "font-semibold text-accent")}>{question.name}</span>
        <Effect amount={effect} isOptional={Boolean(question.item)} />
        <small className="col-start-1 text-sm text-muted">{answer}</small>
      </button>
    </li>
  );
}

/** What an answer adds to the tax or takes off it. Only an item ticked on purpose says that it changes nothing. */
function Effect({ amount, isOptional }: { amount: number | null; isOptional: boolean }) {
  return (
    <span
      className={cn(
        "numeral text-lg leading-tight",
        amount !== null && amount < 0 && differenceColor(amount),
      )}
    >
      {amount ? formatDifference(amount) : null}
      {amount === 0 && isOptional && <small className="text-sm text-muted">sans effet</small>}
    </span>
  );
}
