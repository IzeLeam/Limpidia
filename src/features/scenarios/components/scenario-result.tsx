import type { ReactNode } from "react";

import { ResultPanel } from "@/components/layout/workspace";
import { EmptyMessage } from "@/components/ui/empty-message";
import { HeadlineFigure } from "@/components/ui/headline-figure";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers, type PartialAnswers } from "@/features/tax-form/answers";
import { StatementDetails } from "@/features/tax-statement/components/statement-details";
import { differenceColor } from "@/lib/signed-amount";

import { ChangedAnswersTable } from "./changed-answers-table";
import { ChangedFiguresTable } from "./changed-figures-table";

type Props = {
  baseAnswers: Answers;
  /** Null: the tax file holds an error. */
  baseResult: TaxResult | null;
  changes: PartialAnswers;
  answers: Answers;
  /** Null: the scenario holds an error. */
  result: TaxResult | null;
  difference: number;
  differenceText: string;
  onRestore: (code: keyof Answers) => void;
};

/** What the changes are worth, which boxes they touch, and the whole calculation on demand. */
export function ScenarioResult(props: Props) {
  const { baseAnswers, changes, answers, result, onRestore } = props;
  if (Object.keys(changes).length === 0)
    return (
      <ResultPanel label="Comparaison">
        <EmptyMessage>Aucune case modifiée : la comparaison est identique au dossier.</EmptyMessage>
      </ResultPanel>
    );
  return (
    <ResultPanel label="Comparaison">
      <DifferenceSummary {...props} />
      <ChangedAnswersTable baseAnswers={baseAnswers} changes={changes} onRestore={onRestore} />
      {result && <StatementDetails result={result} answers={answers} />}
    </ResultPanel>
  );
}

function DifferenceSummary({ baseResult, result, difference, differenceText }: Props): ReactNode {
  if (!baseResult)
    return <EmptyMessage>Le dossier contient des erreurs : corrigez-le d&apos;abord.</EmptyMessage>;
  if (!result)
    return <EmptyMessage>Le calcul reprendra une fois les champs signalés corrigés.</EmptyMessage>;
  return (
    <>
      <HeadlineFigure
        figure={differenceText}
        figureClassName={differenceColor(difference)}
        caption="par rapport au dossier"
      />
      <ChangedFiguresTable baseResult={baseResult} result={result} />
    </>
  );
}
