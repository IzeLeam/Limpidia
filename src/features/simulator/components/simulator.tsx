"use client";
import { useMemo, useState } from "react";

import { ResultBar, ResultPanel, Workspace, WorkspaceColumns } from "@/components/layout/workspace";
import { PanelNote } from "@/components/ui/panel-text";
import { GetStartedLink } from "@/features/auth/components/get-started-link";
import { type Choices } from "@/features/guide/questions/question";
import { simulatorQuestions } from "@/features/simulator/simulator-questions";
import { amountOf, blankAnswers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";
import { Statement } from "@/features/tax-statement/components/statement";
import { formatEuros } from "@/lib/format";

import { BirthYearFields } from "./birth-year-fields";
import { SimulatorQuestion } from "./simulator-question";

const INCOME_BOXES = ["1AJ", "1BJ", "1AS", "1BS", "1AP", "1BP"] as const;

/** The engine of the tax file on the main questions, without an account. Nothing is sent or kept. */
export function Simulator({ isSignUpOpen }: { isSignUpOpen: boolean }) {
  const [answers, setAnswers] = useState(blankAnswers);
  const [choices, setChoices] = useState<Choices>({});
  const validation = useMemo(() => validateAnswers(answers), [answers]);
  const { result, taxParameters, texts } = validation;
  const hasIncome = INCOME_BOXES.some((code) => amountOf(answers, code) > 0);
  const hasRetirementPension = amountOf(answers, "1AS") + amountOf(answers, "1BS") > 0;
  const update = (changes: PartialAnswers) => setAnswers((current) => ({ ...current, ...changes }));

  return (
    <Workspace>
      <WorkspaceColumns>
        <div className="space-y-10">
          {simulatorQuestions(answers, choices).map((question) => (
            <SimulatorQuestion
              key={question.id}
              question={question}
              answers={answers}
              choices={choices}
              validation={validation}
              onOption={(option) => {
                update(option.answers);
                setChoices((current) => ({ ...current, [question.id]: option.id }));
              }}
              onField={(code, value) => update({ [code]: value })}
            >
              {question.id === "pensions" && hasRetirementPension && (
                <BirthYearFields
                  answers={answers}
                  errors={validation.errors}
                  onChange={(code, value) => update({ [code]: value })}
                />
              )}
            </SimulatorQuestion>
          ))}
        </div>
        <ResultPanel label="Votre impôt">
          {!result && (
            <p className="text-lg text-muted">Le calcul reprendra une fois la réponse corrigée.</p>
          )}
          {result && !hasIncome && (
            <p className="font-serif text-xl leading-snug text-muted">
              Indiquez un salaire ou une retraite : votre impôt s’affichera ici, étape par étape.
            </p>
          )}
          {result && hasIncome && (
            <>
              <Statement result={result} answers={answers} />
              {taxParameters.provisional && <PanelNote>{texts.taxYear}</PanelNote>}
            </>
          )}
          <div className="mt-8 border-t border-rule pt-6">
            <p className="mb-4 text-pretty">
              Dons, frais réels, garde d’enfants, loyers, placements : le dossier gratuit les compte
              aussi, et garde vos réponses.
            </p>
            <GetStartedLink isOpen={isSignUpOpen} variant="primary">
              Créer mon dossier gratuit
            </GetStartedLink>
          </div>
        </ResultPanel>
      </WorkspaceColumns>
      <ResultBar
        label="Votre impôt"
        figure={result && hasIncome ? formatEuros(result.netTax) : "–"}
      />
    </Workspace>
  );
}
