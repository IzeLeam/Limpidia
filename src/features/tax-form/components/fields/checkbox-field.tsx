import type { ComponentProps, ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";
import { entriesOf } from "@/lib/entries-of";

import { BoxCode, isOfficialCode } from "./labels";
import { BaseAnswer, Notice } from "./messages";
import { WithHelp } from "./with-help";

export const CHECKBOX_LABEL =
  "flex cursor-pointer items-start gap-2.5 text-base has-disabled:cursor-not-allowed has-disabled:text-muted";

/** The bare checkbox of a box. Its id and name are the code of the box. */
export function BoxCheckbox({
  code,
  ...props
}: { code: AnswerCode } & Pick<ComponentProps<"input">, "aria-label">) {
  const { value, setValue, isDisabled } = useBox(code);
  return (
    <Checkbox
      id={code}
      name={code}
      checked={value === true}
      disabled={isDisabled}
      onChange={(event) => setValue(event.target.checked)}
      className="mt-1"
      {...props}
    />
  );
}

export function CheckboxField({ code, children }: { code: AnswerCode; children: ReactNode }) {
  const box = useBox(code);
  return (
    <>
      <WithHelp code={code} placement="checkbox">
        <label
          className={cn(CHECKBOX_LABEL, "mt-1 mb-2.5", box.isChanged && "text-accent")}
          data-changed={box.isChanged || undefined}
        >
          <BoxCheckbox code={code} />
          <span>
            {isOfficialCode(code) && <BoxCode code={code} />}
            {children}
          </span>
        </label>
      </WithHelp>
      <Notice>{box.notice}</Notice>
      <BaseAnswer box={box} />
    </>
  );
}

/** Checkboxes one after the other: their labels, by box code. */
export function CheckboxFields({ labels }: { labels: Partial<Record<AnswerCode, ReactNode>> }) {
  return entriesOf(labels).map(([code, label]) => (
    <CheckboxField key={code} code={code}>
      {label}
    </CheckboxField>
  ));
}
