import { HeadlineFigure } from "@/components/ui/headline-figure";
import { PANEL_NOTE } from "@/components/ui/panel-text";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers } from "@/features/tax-form/answers";
import { balanceLabel } from "@/features/tax-statement/tax-labels";
import { cn } from "@/lib/cn";
import { formatEuros, formatNumber, formatPercent } from "@/lib/format";

import { EstimateNotes } from "./estimate-notes";
import { StatementDetails } from "./statement-details";

/** The result of a tax file: the tax and its key figures, the details on demand. */
export function Statement({ result, answers }: { result: TaxResult; answers: Answers }) {
  return (
    <>
      <HeadlineFigure
        figure={formatEuros(Math.abs(result.netTax))}
        caption={
          result.netTax < 0 ? "Crédits d'impôt restitués" : `Impôt sur le revenu ${result.taxYear}`
        }
      >
        {result.balance !== result.netTax && <Balance result={result} />}
      </HeadlineFigure>
      <KeyFigures result={result} />
      <EstimateNotes result={result} className={PANEL_NOTE} />
      <StatementDetails result={result} answers={answers} />
    </>
  );
}

function Balance({ result }: { result: TaxResult }) {
  return (
    <div className={cn("text-base font-semibold", result.balance < 0 && "text-favorable")}>
      {balanceLabel(result)}
    </div>
  );
}

function KeyFigures({ result }: { result: TaxResult }) {
  const figures = [
    ["Taux moyen", formatPercent(result.averageRate)],
    ["Taux marginal", formatPercent(result.marginalRate)],
    ["Parts", formatNumber(result.shares)],
    ["Taux de prélèvement", formatPercent(result.withholdingRate)],
  ];
  return (
    <dl className="grid grid-cols-2">
      {figures.map(([label, figure]) => (
        <div key={label} className="border-b border-line py-3 pr-3.5 even:border-l even:pl-4">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 numeral text-xl leading-tight font-medium">{figure}</dd>
        </div>
      ))}
    </dl>
  );
}
