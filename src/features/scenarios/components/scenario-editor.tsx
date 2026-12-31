import { useEffect, useMemo, useState } from "react";

import { ResultBar, Workspace, WorkspaceColumns } from "@/components/layout/workspace";
import { NAME_MAX_LENGTH } from "@/config/limits";
import { encryptScenario } from "@/features/scenarios/scenario-cipher";
import type { StoredScenario } from "@/features/scenarios/stored-scenario";
import { type Answers } from "@/features/tax-form/answers";
import { TaxForm } from "@/features/tax-form/components/tax-form";
import { validateAnswers } from "@/features/tax-form/validation";
import { totalDue } from "@/features/tax-statement/total-due";
import { completeMission } from "@/features/tour/tour-progress";
import { useAutosave } from "@/features/vault/use-autosave";
import { useVault } from "@/features/vault/vault-context";
import { formatEuros } from "@/lib/format";
import { formatDifference } from "@/lib/signed-amount";

import { ScenarioHeader } from "./scenario-header";
import { ScenarioResult } from "./scenario-result";
import { useScenarioAnswers } from "./use-scenario-answers";

/** The tax form with other answers than the tax file, which does not move. */
export function ScenarioEditor({
  id,
  initial,
  savedCiphertext,
  baseAnswers,
}: {
  id: string;
  initial: StoredScenario;
  savedCiphertext: string;
  baseAnswers: Answers;
}) {
  const { dek, userId } = useVault();
  const [name, setName] = useState(initial.name);
  const { changes, answers, changeAnswer } = useScenarioAnswers(baseAnswers, initial.changes);
  const baseResult = useMemo(() => validateAnswers(baseAnswers).result, [baseAnswers]);
  const validation = useMemo(() => validateAnswers(answers), [answers]);

  const autosave = useAutosave({
    path: `/api/scenarios/${id}`,
    method: "PATCH",
    content: { name, changes },
    savedCiphertext,
    encrypt: (content) => {
      // An emptied name keeps the former one
      const savedName = content.name.trim().slice(0, NAME_MAX_LENGTH) || initial.name;
      return encryptScenario(id, { name: savedName, changes: content.changes }, dek, userId);
    },
  });

  const { result } = validation;
  const hasChanges = Object.keys(changes).length > 0;
  useEffect(() => {
    if (hasChanges) completeMission(userId, "comparison");
  }, [hasChanges, userId]);
  const difference = baseResult && result ? Math.round(totalDue(result) - totalDue(baseResult)) : 0;
  const differenceText = difference === 0 ? formatEuros(0) : formatDifference(difference);

  return (
    <Workspace>
      <ScenarioHeader
        id={id}
        name={name}
        savedName={name || initial.name}
        onNameChange={setName}
        autosave={autosave}
      />
      <WorkspaceColumns>
        <div>
          <TaxForm
            answers={answers}
            onChange={changeAnswer}
            validation={validation}
            baseAnswers={baseAnswers}
          />
        </div>
        <ScenarioResult
          baseAnswers={baseAnswers}
          baseResult={baseResult}
          changes={changes}
          answers={answers}
          result={result}
          difference={difference}
          differenceText={differenceText}
          onRestore={(code) => changeAnswer(code, baseAnswers[code])}
        />
      </WorkspaceColumns>
      {baseResult && result && hasChanges && (
        <ResultBar label="Écart avec le dossier" figure={differenceText} />
      )}
    </Workspace>
  );
}
