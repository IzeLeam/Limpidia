import { createContext, useContext } from "react";

import { type Answers, type AnswerValue } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { describeAnswer } from "@/features/tax-form/describe-answer";
import { type Explanation } from "@/features/tax-form/explanations/explanation";
import { type Validation } from "@/features/tax-form/validation";

type TaxFormContextValue = {
  answers: Answers;
  onChange: (code: AnswerCode, value: AnswerValue) => void;
  validation: Validation;
  /** The tax file a scenario starts from: the boxes that differ from it are marked. */
  baseAnswers?: Answers;
  explanations: Record<string, Explanation>;
  /** The box the mascot is explaining. */
  explainedCode: string | null;
  /** Calls the mascot to a box, or sends it away when it is already there. */
  toggleExplanation: (code: string) => void;
};

const TaxFormContext = createContext<TaxFormContextValue | null>(null);
export const TaxFormProvider = TaxFormContext.Provider;

export function useTaxForm() {
  const context = useContext(TaxFormContext);
  if (!context) throw new Error("A field must be inside <TaxForm>");
  return context;
}

/** Everything a field needs to know about its box. */
export function useBox(code: AnswerCode) {
  const { answers, onChange, validation, baseAnswers } = useTaxForm();
  const isDisabled = validation.disabledBoxes.has(code);
  const setValue = (value: AnswerValue) => onChange(code, value);
  return {
    value: answers[code],
    setValue,
    restore: () => baseAnswers && setValue(baseAnswers[code]),
    isDisabled,
    error: isDisabled ? undefined : validation.errors[code],
    notice: isDisabled ? undefined : validation.notices[code],
    isChanged: baseAnswers !== undefined && baseAnswers[code] !== answers[code],
    /** The answer of the tax file, in words. */
    baseText: describeAnswer(code, baseAnswers?.[code]),
  };
}

export type Box = ReturnType<typeof useBox>;
