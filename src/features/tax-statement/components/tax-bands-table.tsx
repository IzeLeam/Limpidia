import { Cell, FigureTable, HeadCell } from "@/components/ui/figure-table";
import { type TaxBand } from "@/features/tax-engine/steps/rates";
import { formatEuros, formatPercent } from "@/lib/format";

/** The bands of the scale one share goes through. */
export function TaxBandsTable({ bands }: { bands: TaxBand[] }) {
  return (
    <FigureTable>
      <thead>
        <tr>
          <HeadCell>Tranche</HeadCell>
          <HeadCell numeric>Taux</HeadCell>
          <HeadCell numeric>Base</HeadCell>
          <HeadCell numeric>Impôt</HeadCell>
        </tr>
      </thead>
      <tbody>
        {bands.map(({ lower, upper, rate, amount, tax }) => (
          <tr key={lower}>
            <Cell>
              {formatEuros(lower)} à {upper === Infinity ? "…" : formatEuros(upper)}
            </Cell>
            <Cell numeric>{formatPercent(rate * 100)}</Cell>
            <Cell numeric>{formatEuros(amount)}</Cell>
            <Cell numeric>{formatEuros(tax)}</Cell>
          </tr>
        ))}
      </tbody>
    </FigureTable>
  );
}
