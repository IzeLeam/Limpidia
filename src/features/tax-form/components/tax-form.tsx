"use client";
import { useMemo, useRef } from "react";

import { WanderingMascot } from "@/features/mascot/components/wandering-mascot";
import { type Answers, type AnswerValue } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { explanations } from "@/features/tax-form/explanations";
import { type Validation } from "@/features/tax-form/validation";

import { FormSection } from "./fields/form-section";
import { FORM_SECTIONS } from "./sections/form-sections";
import { TaxFormProvider } from "./tax-form-context";
import { useExplainedBox } from "./use-explained-box";
import { useOpenFilledSections } from "./use-open-filled-sections";

/** The boxes of the official form, in its order. With `baseAnswers`, those that differ from it are marked. */
export function TaxForm({
  answers,
  onChange,
  validation,
  baseAnswers,
}: {
  answers: Answers;
  onChange: (code: AnswerCode, value: AnswerValue) => void;
  validation: Validation;
  baseAnswers?: Answers;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  useOpenFilledSections(formRef);
  const { explainedCode, toggleExplanation, closeExplanation } = useExplainedBox(formRef);
  const { taxParameters } = validation;
  const boxExplanations = useMemo(() => explanations(taxParameters), [taxParameters]);

  return (
    <TaxFormProvider
      value={{
        answers,
        onChange,
        validation,
        baseAnswers,
        explanations: boxExplanations,
        explainedCode,
        toggleExplanation,
      }}
    >
      <form
        ref={formRef}
        noValidate
        autoComplete="off"
        className="relative"
        onSubmit={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key === "Escape") closeExplanation();
        }}
      >
        <WanderingMascot calledTo={explainedCode} />
        {FORM_SECTIONS.map(({ title, Fields, isOpen }, index) => (
          <FormSection key={title} number={index + 1} title={title} open={isOpen}>
            <Fields />
          </FormSection>
        ))}
      </form>
    </TaxFormProvider>
  );
}
