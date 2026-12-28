import { useMemo, useState } from "react";

import { ResultBar, Workspace, WorkspaceColumns } from "@/components/layout/workspace";
import { NAME_MAX_LENGTH } from "@/config/limits";
import { encryptScenario } from "@/features/scenarios/scenario-cipher";
import type { StoredScenario } from "@/features/scenarios/stored-scenario";
import { type Answers } from "@/features/tax-form/answers";
import { TaxForm } from "@/features/tax-form/components/tax-form";
import { validateAnswers } from "@/features/tax-form/validation";
import { formatDifference } from "@/features/tax-statement/signed-amount";
import { totalDue } from "@/features/tax-statement/total-due";
import { useVault } from "@/features/vault/vault-context";
import { formatEuros } from "@/lib/format";
import { useAutosave } from "@/lib/use-autosave";

import { ScenarioHeader } from "./scenario-header";
import { ScenarioResult } from "./scenario-result";
import { useScenarioAnswers } from "./use-scenario-answers";

/** The tax form with other answers than the tax file, which does not move. */
export function ScenarioEditor({
  id,
  initial,
  baseAnswers,
}: {
  id: string;
  initial: StoredScenario;
  baseAnswers: Answers;
}) {
  const { dek: key, userId } = useVault();
  const [name, setName] = useState(initial.name);
  const { changes, answers, changeAnswer } = useScenarioAnswers(baseAnswers, initial.changes);
  const baseResult = useMemo(() => validateAnswers(baseAnswers).result, [baseAnswers]);
  const validation = useMemo(() => validateAnswers(answers), [answers]);

  const autosave = useAutosave(
    `/api/scenarios/${id}`,
    "PATCH",
    { name, changes },
    async (content) => {
      // An emptied name keeps the former one
      const savedName = content.name.trim().slice(0, NAME_MAX_LENGTH) || initial.name;
      const scenario = { name: savedName, changes: content.changes };
      return { ciphertext: await encryptScenario(id, scenario, key, userId) };
    },
  );

  const { result } = validation;
  const hasChanges = Object.keys(changes).length > 0;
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
        <aside>
          <TaxForm
            answers={answers}
            onChange={changeAnswer}
            validation={validation}
            baseAnswers={baseAnswers}
          />
        </aside>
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
