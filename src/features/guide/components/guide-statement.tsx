import { answerInWords, questionEffects } from "@/features/guide/questionnaire";
import { type Choices, type Question } from "@/features/guide/questions/question";
import { balanceLabel, hasPrepaidTax, netTaxLabel } from "@/features/guide/tax-labels";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers } from "@/features/tax-form/answers";
import { cn } from "@/lib/cn";
import { formatEuros } from "@/lib/format";

import styles from "./guide-statement.module.css";
import { NetTaxAmount } from "./net-tax-amount";
import revealStyles from "./reveal.module.css";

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
    <aside className={cn(styles.statement, isSummary && styles.final)} aria-label="Votre relevé">
      {isSummary && <h2 className="heading text-[1.375rem]">Ce qui compose ce montant</h2>}
      {!isSummary && isTaxVisible && <Total result={result} />}
      {!isSummary && !isTaxVisible && (
        <p className="max-w-[16em] font-serif text-[1.25rem] leading-[1.35] text-muted">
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
          <NetTaxAmount result={result} className="text-[clamp(2.5rem,4vw,3.5rem)]" />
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
      className={cn(
        revealStyles.reveal,
        "border-t border-line [animation-duration:520ms] first:border-t-rule last:border-b",
      )}
      aria-current={isCurrent ? "step" : undefined}
    >
      <button
        type="button"
        className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-2 py-[9px] text-left transition-[background-color] duration-150 hover:bg-accent-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
        onClick={onEdit}
        title="Modifier cette réponse"
      >
        <span className={cn(isCurrent && "font-semibold text-accent")}>{question.name}</span>
        <Effect amount={effect} isOptional={Boolean(question.item)} />
        <small className="col-start-1 text-[14px] text-muted">{answer}</small>
      </button>
    </li>
  );
}

/** What an answer adds to the tax or takes off it. Only an item ticked on purpose says that it changes nothing. */
function Effect({ amount, isOptional }: { amount: number | null; isOptional: boolean }) {
  const isReduction = amount !== null && amount < 0;
  return (
    <span className={cn("numeral text-[1.1875rem] leading-[1.3]", isReduction && "text-favorable")}>
      {amount ? `${isReduction ? "−" : "+"} ${formatEuros(Math.abs(amount))}` : null}
      {amount === 0 && isOptional && <small className="text-[14px] text-muted">sans effet</small>}
    </span>
  );
}
