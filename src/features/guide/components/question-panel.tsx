import { Button } from "@/components/ui/button";
import { CHECKLIST_STEP } from "@/features/guide/guide-steps";
import { answerInWords } from "@/features/guide/questionnaire";
import { type Question } from "@/features/guide/questions/question";
import { type GuideState } from "@/features/guide/use-guide";
import { type Answers } from "@/features/tax-form/answers";
import { type Validation } from "@/features/tax-form/validation";
import { cn } from "@/lib/cn";

import { SceneActions, SceneTitle } from "./guide-scene";
import { QuestionChecklist } from "./question-checklist";
import { QuestionFields } from "./question-fields";
import { QuestionHelp } from "./question-help";
import { QuestionOptions } from "./question-options";
import revealStyles from "./reveal.module.css";

/** One question: its title, the mascot's help, and the way to answer it. */
export function QuestionPanel({
  question,
  guide,
  answers,
  validation,
}: {
  question: Question;
  guide: GuideState;
  answers: Answers;
  validation: Validation;
}) {
  const { choices } = guide;
  const choiceNote = question.options?.find(({ id }) => id === choices[question.id])?.note;

  return (
    <>
      <SceneTitle>{question.title(validation.p.incomeYear)}</SceneTitle>
      <QuestionHelp help={question.help} where={question.where} />
      {question.options && (
        <QuestionOptions
          options={question.options}
          selectedLabel={answerInWords(answers, question, choices)}
          onSelect={(option) => guide.chooseOption(question, option)}
        />
      )}
      {choiceNote && (
        <p
          className={cn(revealStyles.reveal, "mt-5 max-w-[56ch] border-t border-rule pt-4")}
          role="status"
        >
          {choiceNote}
        </p>
      )}
      {question.id === CHECKLIST_STEP && (
        <QuestionChecklist
          answers={answers}
          choices={choices}
          checkedItems={guide.checkedItems}
          onToggle={guide.toggleItem}
        />
      )}
      {question.fields && (
        <QuestionFields
          question={question}
          answers={answers}
          errors={validation.errors}
          onChange={(code, value) => guide.changeField(question, code, value)}
        />
      )}
      <SceneActions>
        <Button
          type="submit"
          variant="primary"
          className="h-12 min-w-[150px]"
          disabled={guide.hasError}
        >
          Continuer
        </Button>
        <Button type="button" className="h-12" onClick={() => guide.skip(question)}>
          Passer
        </Button>
      </SceneActions>
    </>
  );
}
