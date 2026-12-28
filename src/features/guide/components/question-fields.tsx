import { activeFields } from "@/features/guide/questionnaire";
import { type Field, type Question } from "@/features/guide/questions/question";
import { type Answers } from "@/features/tax-form/answers";
import { type AnswerCode, INTEGER_BOXES, isOneOf } from "@/features/tax-form/boxes";
import { type Validation } from "@/features/tax-form/validation";
import { cn } from "@/lib/cn";

import { GuideAmountField } from "./guide-amount-field";
import { GuideCountField } from "./guide-count-field";

const isCount = (field: Field) => isOneOf(INTEGER_BOXES, field.code);

export function QuestionFields({
  question,
  answers,
  errors,
  onChange,
}: {
  question: Question;
  answers: Answers;
  errors: Validation["errors"];
  onChange: (code: AnswerCode, value: string) => void;
}) {
  const fields = activeFields(answers, question);
  // A question that can only ever ask for one amount shows it larger
  const isSingle = question.fields?.length === 1;
  const isCountList = fields.some(isCount);

  return (
    <div
      className={cn("mt-9", {
        "border-t border-rule": isCountList,
        "max-w-md": isSingle,
        "grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] items-end gap-x-10 gap-y-7":
          !isCountList && !isSingle,
      })}
    >
      {fields.map((field) => {
        const fieldProps = {
          field,
          value: String(answers[field.code]),
          error: errors[field.code],
          onChange: (value: string) => onChange(field.code, value),
        };
        return isCount(field) ? (
          <GuideCountField key={field.code} {...fieldProps} />
        ) : (
          <GuideAmountField
            key={field.code}
            {...fieldProps}
            size={isSingle ? "large" : "normal"}
            hasSlider={question.slider}
          />
        );
      })}
    </div>
  );
}
