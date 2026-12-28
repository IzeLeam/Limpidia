import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { CheckboxField } from "@/features/tax-form/components/fields/checkbox-field";
import { AmountField, AmountFields } from "@/features/tax-form/components/fields/field";
import { FieldPair } from "@/features/tax-form/components/fields/field-pair";
import { GroupLabel } from "@/features/tax-form/components/fields/labels";
import { Notice } from "@/features/tax-form/components/fields/messages";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";
import { RETIREMENT_ROWS } from "@/features/tax-form/grid-rows";

import { DECLARANTS_AND_DEPENDANTS } from "./members";

const FIRST_CHILD = (
  <>
    1<sup>er</sup> enfant
  </>
);
const SECOND_CHILD = (
  <>
    2<sup>e</sup> enfant
  </>
);

const OTHER_DEDUCTIONS = {
  "6GP": "Autres pensions alimentaires, décision de justice définitive avant 2006",
  "6GU": "Autres pensions alimentaires",
  "6DG": "Charges foncières des monuments historiques",
  "6DD": "Déductions diverses",
};

export function DeductionFields() {
  const { taxParameters, texts } = useTaxForm().validation;
  return (
    <>
      <AmountField code="6DE">CSG déductible calculée sur les revenus du patrimoine</AmountField>
      <FieldPair
        label="Pensions alimentaires versées à des enfants majeurs, décision de justice définitive avant 2006"
        boxes={[
          { code: "6GI", label: FIRST_CHILD },
          { code: "6GJ", label: SECOND_CHILD },
        ]}
      />
      <FieldPair
        label="Autres pensions alimentaires versées à des enfants majeurs"
        boxes={[
          { code: "6EL", label: FIRST_CHILD },
          { code: "6EM", label: SECOND_CHILD },
        ]}
      />
      <AmountFields labels={OTHER_DEDUCTIONS} />
      <GroupLabel>Épargne retraite : PER, PERP, Préfon, Corem, CGOS et assimilés</GroupLabel>
      <BoxGrid
        rows={RETIREMENT_ROWS.map(([label, codes]) => ({ label, codes }))}
        columns={DECLARANTS_AND_DEPENDANTS}
      />
      <CheckboxField code="6QR">Bénéficier du plafond non utilisé de votre conjoint</CheckboxField>
      <CheckboxField code="6QW">
        Nouvellement domicilié en France en {taxParameters.incomeYear}, après trois ans à
        l&apos;étranger
      </CheckboxField>
      <Notice>{texts.retirementPlan}</Notice>
    </>
  );
}
