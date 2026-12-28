import type { ComponentProps, ReactNode } from "react";

import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";

import { BoxCode, isOfficialCode } from "./labels";
import { BaseAnswer, Notice } from "./messages";
import { WithHelp } from "./with-help";

export const CHECKBOX_LABEL =
  "flex cursor-pointer items-start gap-2.5 text-[15px] has-disabled:cursor-not-allowed has-disabled:text-muted";

/** The bare checkbox of a box. Its id and name are the code of the box. */
export function BoxCheckbox({
  code,
  ...props
}: { code: string } & Pick<ComponentProps<"input">, "aria-label">) {
  const { value, setValue, isDisabled } = useBox(code);
  return (
    <input
      type="checkbox"
      id={code}
      name={code}
      checked={value === true}
      disabled={isDisabled}
      onChange={(event) => setValue(event.target.checked)}
      className="mt-[3px] size-[17px] flex-none cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage"
      {...props}
    />
  );
}

export function CheckboxField({ code, children }: { code: string; children: ReactNode }) {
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
export function CheckboxFields({ labels }: { labels: Record<string, ReactNode> }) {
  return Object.entries(labels).map(([code, label]) => (
    <CheckboxField key={code} code={code}>
      {label}
    </CheckboxField>
  ));
}
