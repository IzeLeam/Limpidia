import { Cell, FigureTable, HeadCell } from "@/components/ui/figure-table";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { PanelHeading } from "@/features/tax-statement/components/panel-text";
import { formatEuros, formatNumber, formatPercent } from "@/lib/format";

const FIGURES: { label: string; format: (result: TaxResult) => string }[] = [
  { label: "Impôt sur le revenu", format: (result) => formatEuros(result.netTax) },
  { label: "Prélèvements sociaux", format: (result) => formatEuros(result.socialLevies) },
  { label: "Revenu imposable", format: (result) => formatEuros(result.taxableIncome) },
  { label: "Parts", format: (result) => formatNumber(result.shares) },
  { label: "Taux marginal", format: (result) => formatPercent(result.marginalRate) },
];

/** The tax file and the scenario side by side. A figure that reads the same on both sides says nothing. */
export function ChangedFiguresTable({
  baseResult,
  result,
}: {
  baseResult: TaxResult;
  result: TaxResult;
}) {
  const changedFigures = FIGURES.filter(({ format }) => format(baseResult) !== format(result));
  if (changedFigures.length === 0) return null;
  return (
    <>
      <PanelHeading>Ce qui change</PanelHeading>
      <FigureTable>
        <thead>
          <tr>
            <HeadCell aria-label="Chiffre" />
            <HeadCell numeric>Dossier</HeadCell>
            <HeadCell numeric>Comparaison</HeadCell>
          </tr>
        </thead>
        <tbody>
          {changedFigures.map(({ label, format }) => (
            <tr key={label}>
              <Cell>{label}</Cell>
              <Cell numeric>{format(baseResult)}</Cell>
              <Cell numeric>{format(result)}</Cell>
            </tr>
          ))}
        </tbody>
      </FigureTable>
    </>
  );
}
