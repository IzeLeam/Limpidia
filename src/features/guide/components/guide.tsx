"use client";
import { type ReactNode } from "react";

import { answeredQuestions } from "@/features/guide/guide-steps";
import { useGuide } from "@/features/guide/use-guide";
import { type Answers } from "@/features/tax-form/answers";
import { type Validation } from "@/features/tax-form/validation";

import { GuideHeader } from "./guide-header";
import { GuideScene } from "./guide-scene";
import { GuideStatement } from "./guide-statement";
import { GuideSummary } from "./guide-summary";
import styles from "./guide.module.css";
import { ProgressRibbon } from "./progress-ribbon";
import { QuestionPanel } from "./question-panel";
import { TaxBar } from "./tax-bar";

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
    <div className={styles.guide}>
      <ProgressRibbon progress={progress / questions.length} />
      <GuideHeader
        steps={questions}
        stepIndex={stepIndex}
        progress={progress}
        statusIndicator={statusIndicator}
        onGoTo={guide.goTo}
        onClose={onClose}
      />
      <div className={styles.body}>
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
