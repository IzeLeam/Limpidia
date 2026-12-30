import { type ReactNode } from "react";

import { QuestionFields } from "@/features/guide/components/question-fields";
import { QuestionOptions } from "@/features/guide/components/question-options";
import { answerInWords } from "@/features/guide/questionnaire";
import { type Choices, type Option, type Question } from "@/features/guide/questions/question";
import { type Answers } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { type Validation } from "@/features/tax-form/validation";

/** One question of the guide, among the others on the page. */
export function SimulatorQuestion({
  question,
  answers,
  choices,
  validation,
  onOption,
  onField,
  children,
}: {
  question: Question;
  answers: Answers;
  choices: Choices;
  validation: Validation;
  onOption: (option: Option) => void;
  onField: (code: AnswerCode, value: string) => void;
  /** Below the answer. */
  children?: ReactNode;
}) {
  const { id, title, help, where, options, fields } = question;
  const note = options?.find((option) => option.id === choices[id])?.note;
  return (
    <section className="border-b border-rule pb-10 last:border-b-0">
      <h2 className="heading text-2xl lg:text-3xl">{title(validation.taxParameters.incomeYear)}</h2>
      <p className="mt-2 max-w-prose text-pretty text-muted">
        {[help, where].filter(Boolean).join(" ")}
      </p>
      {options && (
        <QuestionOptions
          options={options}
          selectedLabel={answerInWords(answers, question, choices)}
          onSelect={onOption}
        />
      )}
      {note && (
        <p className="mt-5 max-w-prose" role="status">
          {note}
        </p>
      )}
      {fields && (
        <QuestionFields
          question={question}
          answers={answers}
          errors={validation.errors}
          onChange={onField}
        />
      )}
      {children}
    </section>
  );
}
