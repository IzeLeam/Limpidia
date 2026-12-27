import { activeFields } from "@/features/guide/questionnaire";
import { type Field, type Question } from "@/features/guide/questions/question";
import { type Answers } from "@/features/tax-form/answers";
import { INTEGER_BOXES } from "@/features/tax-form/boxes";
import { type Validation } from "@/features/tax-form/validation";
import { cn } from "@/lib/cn";

import { AmountField } from "./amount-field";
import { CountField } from "./count-field";

const isCount = (field: Field) => INTEGER_BOXES.includes(field.code);

export function QuestionFields({
  question,
  answers,
  errors,
  onChange,
}: {
  question: Question;
  answers: Answers;
  errors: Validation["errors"];
  onChange: (code: string, value: string) => void;
}) {
  const fields = activeFields(answers, question);
  // A question that can only ever ask for one amount shows it larger
  const isSingle = question.fields?.length === 1;
  const isCountList = fields.some(isCount);

  return (
    <div
      className={cn("mt-9", {
        "border-t border-rule": isCountList,
        "max-w-[460px]": isSingle,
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
          <CountField key={field.code} {...fieldProps} />
        ) : (
          <AmountField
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
