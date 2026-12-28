import { Disclosure } from "@/components/ui/disclosure";
import { PanelHeading, PanelNote } from "@/components/ui/panel-text";
import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { type Answers } from "@/features/tax-form/answers";
import { statementNotes } from "@/features/tax-statement/statement-notes";
import {
  incomeRows,
  paymentRows,
  socialLevyRows,
  taxRows,
} from "@/features/tax-statement/statement-rows";

import { StatementTable } from "./statement-table";
import { TaxBandsTable } from "./tax-bands-table";

/** The whole calculation, line by line, folded until the member asks for it. */
export function StatementDetails({ result, answers }: { result: TaxResult; answers: Answers }) {
  const hasPayments = result.balance !== result.netTax;
  const hasSocialLevies = result.totalLevies > 0 || result.leviesAlreadyPaid > 0;
  return (
    <Disclosure
      className="mt-6 open:[&>summary]:mb-5"
      summaryClassName="items-center gap-2 font-serif text-xl after:ml-2 after:size-2"
      summary="Détail du calcul"
    >
      <PanelHeading>Revenus</PanelHeading>
      <StatementTable rows={incomeRows(result, answers)} />

      <PanelHeading>Calcul de l&apos;impôt</PanelHeading>
      <StatementTable rows={taxRows(result, answers)} />
      {statementNotes(result, answers).map((note) => (
        <PanelNote key={note}>{note}</PanelNote>
      ))}

      {hasPayments && (
        <>
          <PanelHeading>Paiement</PanelHeading>
          <StatementTable rows={paymentRows(result, answers)} />
        </>
      )}
      {hasSocialLevies && (
        <>
          <PanelHeading>Prélèvements sociaux</PanelHeading>
          <StatementTable rows={socialLevyRows(result, answers)} />
        </>
      )}

      <PanelHeading>Barème appliqué à une part</PanelHeading>
      {result.taxBands.length > 0 ? (
        <TaxBandsTable bands={result.taxBands} />
      ) : (
        <PanelNote>Le quotient familial est nul.</PanelNote>
      )}
      <PanelNote>
        Le taux de prélèvement est celui du foyer, appliqué à partir de septembre{" "}
        {Number(result.taxYear)} ; il ignore les réductions et crédits d&apos;impôt.
      </PanelNote>
    </Disclosure>
  );
}
