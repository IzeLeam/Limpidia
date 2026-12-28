import type { ReactNode } from "react";

import { type AnswerCode } from "@/features/tax-form/boxes";
import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";

import { BoxInput, EuroInput } from "./box-input";
import { FieldFrame } from "./field";
import { BoxCode, GroupLabel } from "./labels";
import { BaseAnswer, BoxMessage } from "./messages";
import { WithHelp } from "./with-help";

type PairKind = "amount" | "year";
type PairedBox = { code: AnswerCode; label: ReactNode };

/** Two boxes under one label: the same question for two people. */
export function FieldPair({
  label,
  boxes,
  kind = "amount",
}: {
  label: ReactNode;
  boxes: [PairedBox, PairedBox];
  kind?: PairKind;
}) {
  return (
    <FieldFrame>
      <WithHelp code={boxes[0].code} placement="field">
        <GroupLabel>{label}</GroupLabel>
      </WithHelp>
      <div className="grid grid-cols-2 gap-2">
        {boxes.map((box) => (
          <PairedField key={box.code} {...box} kind={kind} />
        ))}
      </div>
    </FieldFrame>
  );
}

function PairedField({ code, label, kind }: PairedBox & { kind: PairKind }) {
  const box = useBox(code);
  return (
    <div data-changed={box.isChanged || undefined}>
      <label
        htmlFor={code}
        className={cn("mb-1 block text-sm", box.isChanged ? "text-accent" : "text-muted")}
      >
        <BoxCode code={code} />
        {label}
      </label>
      {kind === "year" ? <BoxInput code={code} kind="year" /> : <EuroInput code={code} />}
      <BoxMessage code={code} box={box} />
      <BaseAnswer box={box} />
    </div>
  );
}
