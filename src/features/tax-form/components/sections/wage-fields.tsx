import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { AmountField } from "@/features/tax-form/components/fields/field";
import { rowCodes, WAGE_ROWS } from "@/features/tax-form/grid-rows";

import { MEMBERS } from "./members";

export function WageFields() {
  return (
    <>
      <BoxGrid
        rows={WAGE_ROWS.map(([key, label, isCheckbox]) => ({
          label,
          codes: rowCodes(key),
          kind: isCheckbox ? "checkbox" : "amount",
        }))}
        columns={MEMBERS}
      />
      <AmountField code="otherIncome">
        Autres revenus nets imposables (hors formulaire officiel)
      </AmountField>
    </>
  );
}
