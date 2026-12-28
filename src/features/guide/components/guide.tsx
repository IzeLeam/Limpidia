"use client";
import { type ReactNode } from "react";

import { answeredQuestions } from "@/features/guide/guide-steps";
import { useGuide } from "@/features/guide/use-guide";
import { type Answers } from "@/features/tax-form/answers";
import { type Validation } from "@/features/tax-form/validation";
import { cn } from "@/lib/cn";

import { GuideHeader } from "./guide-header";
import { GuideScene } from "./guide-scene";
import { GuideStatement } from "./guide-statement";
import { GuideSummary } from "./guide-summary";
import { ProgressRibbon } from "./progress-ribbon";
import { QuestionPanel } from "./question-panel";
import { TaxBar } from "./tax-bar";

// On a phone the question comes first: the launch offer of the site header waits until the guide is closed
const HIDE_LAUNCH_OFFER = "max-sm:[body:has(&)_aside[aria-label='Offre_de_lancement']]:hidden";

/** Fills the tax file one question at a time, beside a statement that writes itself. */
export function Guide({
  answers,
  onAnswersChange,
  validation,
  userId,
  statusIndicator,
  onClose,
}: {
  answers: Answers;
  onAnswersChange: (answers: Answers) => void;
  validation: Validation;
  userId: string;
  statusIndicator: ReactNode;
  onClose: () => void;
}) {
  const guide = useGuide({ answers, onAnswersChange, validation, userId });
  const { questions, question, stepIndex } = guide;
  const { result } = validation;

  // The current step counts for a fifth: progress is never empty, and only full at the end
  const progress = question ? stepIndex + 0.2 : questions.length;
  const answered = answeredQuestions(questions, answers, stepIndex);
  const isTaxVisible = stepIndex > 0 || answered.some(({ id }) => id !== questions[0].id);

  return (
    <div
      className={cn(
        "relative flex min-h-[calc(100dvh-100px)] flex-col tabular-nums min-[921px]:min-h-[calc(100dvh-150px)]",
        HIDE_LAUNCH_OFFER,
      )}
    >
      <ProgressRibbon progress={progress / questions.length} />
      <GuideHeader
        steps={questions}
        stepIndex={stepIndex}
        progress={progress}
        statusIndicator={statusIndicator}
        onGoTo={guide.goTo}
        onClose={onClose}
      />
      <div className="grid flex-1 grid-cols-1 items-start gap-[clamp(40px,8vw,150px)] pt-7 pb-10 min-[921px]:flex-initial min-[921px]:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] min-[921px]:pt-[clamp(2rem,8vh,5.5rem)] min-[921px]:pb-16">
        <GuideScene
          stepId={guide.stepId}
          isGoingBack={guide.isGoingBack}
          canSubmit={!guide.hasError}
          onAdvance={guide.advance}
        >
          {question ? (
            <QuestionPanel
              question={question}
              guide={guide}
              answers={answers}
              validation={validation}
            />
          ) : (
            <GuideSummary
              result={result}
              taxYear={String(answers.taxYear)}
              provisionalNote={validation.texts.taxYear}
              skippedQuestions={guide.skippedQuestions}
              onGoTo={guide.goTo}
              onClose={onClose}
            />
          )}
        </GuideScene>
        <GuideStatement
          questions={answered}
          answers={answers}
          choices={guide.choices}
          result={result}
          currentStepId={guide.stepId}
          isSummary={!question}
          isTaxVisible={isTaxVisible}
          onGoTo={guide.goTo}
        />
      </div>
      {question && isTaxVisible && result && <TaxBar result={result} />}
    </div>
  );
}
