import { CheckboxField } from "@/features/tax-form/components/fields/checkbox-field";
import { AmountFields } from "@/features/tax-form/components/fields/field";
import { GroupHeading } from "@/features/tax-form/components/fields/labels";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";

const FLAT_RATE_SCHEME = {
  "4BE": "Recettes brutes, sans aucun abattement",
  "4BK":
    "dont recettes de source étrangère ouvrant droit à un crédit d'impôt égal à l'impôt français",
  "4EB": "Recettes brutes exonérées, retenues pour le taux effectif",
};

const ACTUAL_COSTS_SCHEME = {
  "4BA": "Revenus fonciers imposables",
  "4BL":
    "dont revenus de source étrangère ouvrant droit à un crédit d'impôt égal à l'impôt français",
  "4EA": "Revenus fonciers exonérés, retenus pour le taux effectif",
  "4BB": "Déficit imputable sur les revenus fonciers",
  "4BC": "Déficit imputable sur le revenu global",
  "4BD": "Déficits antérieurs non encore imputés",
};

export function RentalFields() {
  const { incomeYear } = useTaxForm().validation.taxParameters;
  return (
    <>
      <GroupHeading>Micro-foncier</GroupHeading>
      <AmountFields labels={FLAT_RATE_SCHEME} />
      <GroupHeading>Régime réel (résultats de la déclaration 2044)</GroupHeading>
      <AmountFields labels={ACTUAL_COSTS_SCHEME} />
      <CheckboxField code="4BN">
        Vous ne percevez plus de revenus fonciers en {incomeYear + 1}
      </CheckboxField>
    </>
  );
}
