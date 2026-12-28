import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

const CELL = "py-[0.6rem] text-left not-first:pl-3 not-first:text-right max-[480px]:not-first:pl-2";
const HEADER_CELL = cn(CELL, "border-b border-rule align-bottom font-semibold");
const BODY_CELL = cn(CELL, "border-b border-line align-top font-normal");

/** One line per case, one column per set of rules. `note` is small print under the label. */
export function ComparisonTable({
  caption,
  columns,
  rows,
}: {
  caption?: string;
  columns: string[];
  rows: { label: string; note?: ReactNode; values: string[] }[];
}) {
  return (
    <table className="mt-5 w-full border-collapse text-base/[1.4] tabular-nums max-[480px]:text-[0.9375rem]">
      {caption && <caption className="pb-2 text-left text-muted">{caption}</caption>}
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col" className={HEADER_CELL}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ label, note, values }) => (
          <tr key={label}>
            <th scope="row" className={BODY_CELL}>
              {label}
              {note && <small className="block text-[0.875rem] text-muted">{note}</small>}
            </th>
            {values.map((value, index) => (
              <td key={columns[index + 1]} className={BODY_CELL}>
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
