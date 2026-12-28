import { AmountField } from "@/features/tax-form/components/fields/field";

export function ExceptionalIncomeFields() {
  return (
    <AmountField code="0XX">
      Montant total des revenus à imposer suivant le système du quotient
    </AmountField>
  );
}
