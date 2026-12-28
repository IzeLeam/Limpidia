import { ANNUITY_BOXES, ANNUITY_CREDIT_BOXES, PENSION_END_BOXES } from "@/features/tax-form/boxes";
import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { CheckboxField } from "@/features/tax-form/components/fields/checkbox-field";
import { GroupLabel } from "@/features/tax-form/components/fields/labels";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";
import { PENSION_ROWS, rowCodes } from "@/features/tax-form/grid-rows";

import { MEMBERS } from "./members";

const ANNUITY_AGES = ["moins de 50 ans", "50 à 59 ans", "60 à 69 ans", "70 ans et plus"];

export function PensionFields() {
  const { incomeYear } = useTaxForm().validation.taxParameters;
  return (
    <>
      <BoxGrid
        rows={PENSION_ROWS.map(([key, label]) => ({ label, codes: rowCodes(key) }))}
        columns={MEMBERS}
      />
      <BoxGrid
        hideHeaders
        rows={[
          {
            label: `Ne perçoit plus ces pensions alimentaires ou étrangères en ${incomeYear + 1}`,
            codes: PENSION_END_BOXES,
            kind: "checkbox",
          },
        ]}
        columns={MEMBERS}
      />
      <CheckboxField code="notTaxable2025">
        Retraité en 2025, sans impôt à payer sur les revenus 2025 (moins de 61 €)
      </CheckboxField>
      <GroupLabel>
        Rentes viagères à titre onéreux : total du foyer, selon l&apos;âge d&apos;entrée en
        jouissance
      </GroupLabel>
      <BoxGrid
        rows={[
          { label: "Rentes", codes: ANNUITY_BOXES },
          {
            label: "Rentes de source étrangère avec crédit d'impôt égal à l'impôt français",
            codes: ANNUITY_CREDIT_BOXES,
          },
        ]}
        columns={ANNUITY_AGES}
      />
    </>
  );
}
