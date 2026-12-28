import type { ReactNode } from "react";

import { type AnswerCode } from "@/features/tax-form/boxes";
import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";
import { entriesOf } from "@/lib/entries-of";

import { BoxInput, EuroInput } from "./box-input";
import { BoxCode, FIELD_LABEL, isOfficialCode } from "./labels";
import { BaseAnswer, BoxMessage } from "./messages";
import { WithHelp } from "./with-help";

/**
 * Room for a label, a control and its messages. On large screens it takes half of the section (form-section.tsx) and four
 * rows (label, control, message, answer of the tax file) shared with the field beside it, so that both stay aligned.
 */
export function FieldFrame({ isChanged, children }: { isChanged?: boolean; children: ReactNode }) {
  return (
    <div
      className="mb-4 xl:row-span-4 xl:grid xl:grid-rows-subgrid"
      data-field
      data-half-width
      data-changed={isChanged || undefined}
    >
      {children}
    </div>
  );
}

/** One box: its label and "?", its control, then what there is to say about the answer. */
export function Field({
  code,
  label,
  children,
}: {
  code: AnswerCode;
  label: ReactNode;
  children: ReactNode;
}) {
  const box = useBox(code);
  return (
    <FieldFrame isChanged={box.isChanged}>
      <WithHelp code={code} placement="field">
        <label htmlFor={code} className={cn(FIELD_LABEL, box.isChanged && "text-accent")}>
          {isOfficialCode(code) && <BoxCode code={code} />}
          {label}
        </label>
      </WithHelp>
      {children}
      <BoxMessage code={code} box={box} />
      <BaseAnswer box={box} />
    </FieldFrame>
  );
}

/** An amount in euros. */
export function AmountField({ code, children }: { code: AnswerCode; children: ReactNode }) {
  return (
    <Field code={code} label={children}>
      <EuroInput code={code} />
    </Field>
  );
}

/** Amounts one after the other: their labels, by box code. */
export function AmountFields({ labels }: { labels: Partial<Record<AnswerCode, ReactNode>> }) {
  return entriesOf(labels).map(([code, label]) => (
    <AmountField key={code} code={code}>
      {label}
    </AmountField>
  ));
}

/** A number of people. */
export function CountField({ code, children }: { code: AnswerCode; children: ReactNode }) {
  return (
    <Field code={code} label={children}>
      <BoxInput code={code} kind="count" />
    </Field>
  );
}
