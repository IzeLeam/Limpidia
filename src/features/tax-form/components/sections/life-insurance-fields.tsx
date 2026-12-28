import { LIFE_INSURANCE_LOSS_BOXES } from "@/features/tax-form/boxes";
import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { AmountFields } from "@/features/tax-form/components/fields/field";
import { GroupHeading, GroupLabel } from "@/features/tax-form/components/fields/labels";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";

const OVER_EIGHT_YEARS = {
  "2DH": "Versements avant le 27.9.2017 : produits soumis au prélèvement libératoire de 7,5 %",
  "2CH": "Versements avant le 27.9.2017 : autres produits",
  "2UU": "Versements depuis le 27.9.2017 : total à répartir entre 2VV et 2WW",
  "2VV": "Versements depuis le 27.9.2017 : produits imposables à 7,5 %",
  "2WW": "Versements depuis le 27.9.2017 : produits imposables à 12,8 %",
};

const UNDER_EIGHT_YEARS = {
  "2XX": "Versements avant le 27.9.2017 : produits soumis au prélèvement libératoire",
  "2YY": "Versements avant le 27.9.2017 : autres produits",
  "2ZZ": "Versements depuis le 27.9.2017",
};

const GAINS_ON_SALE = {
  "2VM": "Versements avant le 27.9.2017 : gains soumis au prélèvement libératoire",
  "2VN": "Versements avant le 27.9.2017 : autres gains",
  "2VO": "Versements depuis le 27.9.2017 : gains imposables à 7,5 %",
  "2VP": "Versements depuis le 27.9.2017 : gains imposables à 12,8 %",
};

export function LifeInsuranceFields() {
  const { lifeInsuranceLossHeaders } = useTaxForm().validation;
  return (
    <>
      <GroupHeading>Contrats de plus de 8 ans</GroupHeading>
      <AmountFields labels={OVER_EIGHT_YEARS} />
      <GroupHeading>Contrats de moins de 8 ans</GroupHeading>
      <AmountFields labels={UNDER_EIGHT_YEARS} />
      <GroupHeading>Gains de cession de bons et contrats</GroupHeading>
      <AmountFields labels={GAINS_ON_SALE} />
      <GroupLabel>Pertes de cession des années passées</GroupLabel>
      <BoxGrid
        rows={[{ label: "Perte restante", codes: LIFE_INSURANCE_LOSS_BOXES }]}
        columns={lifeInsuranceLossHeaders}
      />
    </>
  );
}
