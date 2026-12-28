import { Cell, FigureTable } from "@/components/ui/figure-table";
import type { RowKind, StatementRow } from "@/features/tax-statement/statement-rows";
import { cn } from "@/lib/cn";

const SUBTOTAL = "border-t border-t-foreground font-semibold";
const TOTAL = "border-b-4 border-double border-b-foreground font-semibold";

const CELLS: Record<RowKind, { label: string; amount: string }> = {
  plain: { label: "", amount: "" },
  detail: { label: "pl-4 text-muted", amount: "" },
  subtotal: { label: SUBTOTAL, amount: SUBTOTAL },
  total: { label: TOTAL, amount: cn(TOTAL, "text-[19px]") },
};

export function StatementTable({ rows }: { rows: StatementRow[] }) {
  return (
    <FigureTable>
      <tbody>
        {rows.map(({ label, amount, kind }, index) => (
          // Two rows may have the same label, and the order never changes
          <tr key={`${index}-${label}`}>
            <Cell className={CELLS[kind].label}>{label}</Cell>
            <Cell numeric className={CELLS[kind].amount}>
              {amount}
            </Cell>
          </tr>
        ))}
      </tbody>
    </FigureTable>
  );
}
