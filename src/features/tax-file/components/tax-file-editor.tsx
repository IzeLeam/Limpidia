import { useCallback, useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { ResultBar, ResultPanel, Workspace, WorkspaceColumns } from "@/components/layout/workspace";
import { AutosaveIndicator } from "@/components/ui/autosave-indicator";
import { Button } from "@/components/ui/button";
import { EmptyMessage } from "@/components/ui/empty-message";
import { Guide } from "@/features/guide/components/guide";
import { readGuideProgress, saveGuideProgress } from "@/features/guide/guide-progress";
import { encryptTaxFile } from "@/features/tax-file/tax-file-cipher";
import { type Answers, type AnswerValue } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { TaxForm } from "@/features/tax-form/components/tax-form";
import { declarationLines } from "@/features/tax-form/declaration-lines";
import { validateAnswers } from "@/features/tax-form/validation";
import { Statement } from "@/features/tax-statement/components/statement";
import { completeMission } from "@/features/tour/tour-progress";
import { useAutosave } from "@/features/vault/use-autosave";
import { useVault } from "@/features/vault/vault-context";
import { formatEuros } from "@/lib/format";

import { NextSteps } from "./next-steps";

/** The member's answers, through the guide or on the whole form, with their result beside. */
export function TaxFileEditor({
  initialAnswers,
  savedCiphertext,
}: {
  initialAnswers: Answers;
  /** Null: a tax file never filled in. */
  savedCiphertext: string | null;
}) {
  const { dek, userId } = useVault();
  const [answers, setAnswers] = useState(initialAnswers);
  const validation = useMemo(() => validateAnswers(answers), [answers]);
  const changeAnswer = useCallback(
    (code: AnswerCode, value: AnswerValue) =>
      setAnswers((current) => ({ ...current, [code]: value })),
    [],
  );
  const autosave = useAutosave({
    path: "/api/tax-file",
    method: "PUT",
    content: answers,
    savedCiphertext,
    encrypt: (content) => encryptTaxFile(content, dek, userId),
  });

  // Opens by itself on a tax file never filled in, and comes back where it was unless the member closed it
  const [isGuideOpen, setIsGuideOpen] = useState(
    () => readGuideProgress(userId)?.isOpen ?? !savedCiphertext,
  );
  function showGuide(isOpen: boolean) {
    saveGuideProgress(userId, isOpen);
    setIsGuideOpen(isOpen);
    scrollTo({ top: 0 });
  }

  const isFilled = declarationLines(answers, validation.disabledBoxes).length > 0;
  useEffect(() => {
    if (isFilled && !isGuideOpen) completeMission(userId, "taxFile");
  }, [isFilled, isGuideOpen, userId]);

  if (isGuideOpen) {
    return (
      <Guide
        answers={answers}
        onAnswersChange={setAnswers}
        validation={validation}
        userId={userId}
        statusIndicator={<AutosaveIndicator {...autosave} isCompact />}
        onClose={() => showGuide(false)}
      />
    );
  }

  const { result } = validation;
  return (
    <Workspace>
      <PageHeader title="Mon dossier">
        <AutosaveIndicator {...autosave} />
        <Button type="button" onClick={() => showGuide(true)}>
          Remplir avec le guide
        </Button>
      </PageHeader>

      <WorkspaceColumns>
        <div>
          <TaxForm answers={answers} onChange={changeAnswer} validation={validation} />
        </div>
        <ResultPanel label="Résultat">
          {result ? (
            <Statement result={result} answers={answers} />
          ) : (
            <EmptyMessage>Le calcul reprendra une fois les champs signalés corrigés.</EmptyMessage>
          )}
          <NextSteps />
        </ResultPanel>
      </WorkspaceColumns>

      {result && (
        <ResultBar
          label={result.netTax < 0 ? "Crédits restitués" : `Impôt ${result.taxYear}`}
          figure={formatEuros(Math.abs(result.netTax))}
        />
      )}
    </Workspace>
  );
}
