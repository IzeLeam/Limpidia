import { type AnswerCode } from "@/features/tax-form/boxes";
import { useBox } from "@/features/tax-form/components/tax-form-context";
import { cn } from "@/lib/cn";

import { BoxInput, type InputKind } from "./box-input";
import { BoxCheckbox, CHECKBOX_LABEL } from "./checkbox-field";
import { BoxCode, GroupLabel } from "./labels";
import { BoxMessage } from "./messages";
import { WithHelp } from "./with-help";

/** One question asked for each column. */
export type GridRow = {
  label: string;
  codes: readonly AnswerCode[];
  kind?: InputKind | "checkbox";
};

const COLUMNS: Record<number, string> = {
  2: "grid-cols-2 gap-2",
  3: "grid-cols-3 gap-2",
  4: "grid-cols-4 gap-1.5",
  5: "grid-cols-3 gap-1.5 sm:grid-cols-5",
  6: "grid-cols-3 gap-1.5 sm:grid-cols-6",
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Rows of boxes, one per column (person, year, category…). */
export function BoxGrid({
  rows,
  columns,
  hideHeaders,
}: {
  rows: GridRow[];
  columns: string[];
  /** The names of the columns are then only read by screen readers, with each box. */
  hideHeaders?: boolean;
}) {
  const layout = cn("grid", COLUMNS[columns.length]);
  return (
    <>
      {!hideHeaders && (
        <div className={cn(layout, "mb-2.5 items-end text-xs/[1.25] text-muted")} aria-hidden>
          {columns.map((column) => (
            <span key={column}>{capitalize(column)}</span>
          ))}
        </div>
      )}
      {rows.map(({ label, codes, kind = "amount" }) => (
        <div className="mb-3.5" key={label} data-field>
          <WithHelp code={codes[0]}>
            <GroupLabel>{label}</GroupLabel>
          </WithHelp>
          <div className={layout}>
            {codes.map((code, index) => (
              <GridBox
                key={code}
                code={code}
                name={`${label}, ${columns[index]} (${code})`}
                kind={kind}
              />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function GridBox({
  code,
  name,
  kind,
}: {
  code: AnswerCode;
  /** For screen readers: the row, the column and the code. */
  name: string;
  kind: InputKind | "checkbox";
}) {
  const box = useBox(code);
  const boxCode = <BoxCode code={code} className="mr-0 mb-1 block min-w-0" />;
  return (
    <div
      data-changed={box.isChanged || undefined}
      title={box.isChanged ? `Dossier : ${box.baseText}` : undefined}
    >
      {kind === "checkbox" ? (
        <label className={cn(CHECKBOX_LABEL, "mt-0.5")}>
          <BoxCheckbox code={code} aria-label={name} />
          {boxCode}
        </label>
      ) : (
        <>
          <label htmlFor={code} className="block">
            {boxCode}
          </label>
          <BoxInput code={code} kind={kind} label={name} className="px-2 text-right" />
          <BoxMessage code={code} box={box} className="text-xs" />
        </>
      )}
    </div>
  );
}
