import { Cell, FigureTable, HeadCell } from "@/components/ui/figure-table";
import { TextLink } from "@/components/ui/text-link";
import type { ScenarioSummary } from "@/features/scenarios/summarize-scenarios";
import { formatDifference } from "@/features/tax-statement/signed-amount";
import { formatEuros } from "@/lib/format";

import { differenceColor } from "./difference-color";

/** Each scenario against the tax file, which comes first. */
export function ScenarioTable({
  baseTotal,
  summaries,
}: {
  baseTotal: number | null;
  summaries: ScenarioSummary[];
}) {
  return (
    <div className="mt-12 overflow-x-auto">
      <FigureTable>
        <thead>
          <tr>
            <HeadCell>Comparaison</HeadCell>
            <HeadCell numeric className="max-sm:hidden">
              Cases modifiées
            </HeadCell>
            <HeadCell numeric>Impôt et prélèvements sociaux</HeadCell>
            <HeadCell numeric>Écart avec le dossier</HeadCell>
          </tr>
        </thead>
        <tbody>
          {baseTotal !== null && (
            <tr>
              <Cell className="pl-4 text-muted">Dossier</Cell>
              <Cell numeric className="max-sm:hidden">
                —
              </Cell>
              <Cell numeric>{formatEuros(baseTotal)}</Cell>
              <Cell numeric>—</Cell>
            </tr>
          )}
          {summaries.map(({ id, name, changedCount, total, difference }) => (
            <tr key={id}>
              <Cell>
                <TextLink href={`/comparaisons/${id}`}>{name}</TextLink>
              </Cell>
              <Cell numeric className="max-sm:hidden">
                {changedCount}
              </Cell>
              <Cell numeric>{total === null ? "à corriger" : formatEuros(total)}</Cell>
              <Cell numeric className={differenceColor(difference)}>
                {difference === null ? "—" : formatDifference(difference)}
              </Cell>
            </tr>
          ))}
        </tbody>
      </FigureTable>
    </div>
  );
}
