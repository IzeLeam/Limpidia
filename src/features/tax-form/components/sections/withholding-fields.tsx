import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { AmountField, AmountFields } from "@/features/tax-form/components/fields/field";
import { GroupHeading } from "@/features/tax-form/components/fields/labels";
import { Notice } from "@/features/tax-form/components/fields/messages";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";
import { PAYMENT_ROWS } from "@/features/tax-form/grid-rows";

import { DECLARANTS } from "./members";

const FOREIGN_INCOME = {
  "8TI":
    "Revenus de source étrangère exonérés, retenus pour le taux effectif (hors salaires et pensions)",
  "8TK": "Revenus de source étrangère ouvrant droit à un crédit d'impôt égal à l'impôt français",
};

const ADJUSTMENTS = {
  "8UT": "Plus-values en report d'imposition non expiré",
  "8TF": "Reprises de réductions ou de crédits d'impôt",
};

export function WithholdingFields() {
  const { texts } = useTaxForm().validation;
  return (
    <>
      <AmountFields labels={FOREIGN_INCOME} />
      <Notice>{texts["8TK"]}</Notice>
      <AmountFields labels={ADJUSTMENTS} />
      <GroupHeading>Prélèvement à la source</GroupHeading>
      <BoxGrid
        rows={PAYMENT_ROWS.map(([label, codes]) => ({ label, codes }))}
        columns={DECLARANTS}
      />
      <AmountField code="8EA">Avance de réductions et crédits perçue en janvier</AmountField>
    </>
  );
}
