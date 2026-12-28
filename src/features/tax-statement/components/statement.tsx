import { HeadlineFigure } from "@/components/ui/headline-figure";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers } from "@/features/tax-form/answers";
import { cn } from "@/lib/cn";
import { formatEuros, formatNumber, formatPercent } from "@/lib/format";

import { EstimateNotes } from "./estimate-notes";
import { PANEL_NOTE } from "./panel-text";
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
        {result.balance !== result.netTax && <Balance balance={result.balance} />}
      </HeadlineFigure>
      <KeyFigures result={result} />
      <EstimateNotes result={result} className={PANEL_NOTE} />
      <StatementDetails result={result} answers={answers} />
    </>
  );
}

function Balance({ balance }: { balance: number }) {
  return (
    <div className={cn("text-[15px] font-semibold", balance < 0 && "text-favorable")}>
      {balance >= 0
        ? `Reste à payer : ${formatEuros(balance)}`
        : `Remboursement attendu : ${formatEuros(-balance)}`}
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
    <dl className="grid grid-cols-[1fr_1fr]">
      {figures.map(([label, figure]) => (
        <div key={label} className="border-b border-line py-3 pr-3.5 even:border-l even:pl-4">
          <dt className="text-[13px] text-muted">{label}</dt>
          <dd className="mt-1 numeral text-[21px] leading-[1.1] font-medium">{figure}</dd>
        </div>
      ))}
    </dl>
  );
}
