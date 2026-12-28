import { INVESTMENT_LOSS_BOXES, LOAN_LOSS_BOXES } from "@/features/tax-form/boxes";
import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { CheckboxField } from "@/features/tax-form/components/fields/checkbox-field";
import { AmountField, AmountFields } from "@/features/tax-form/components/fields/field";
import { FormSubsection } from "@/features/tax-form/components/fields/form-section";
import { GroupLabel } from "@/features/tax-form/components/fields/labels";
import { Notice } from "@/features/tax-form/components/fields/messages";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";

import { LifeInsuranceFields } from "./life-insurance-fields";

const MAIN_INCOME = {
  "2DC": "Revenus des actions et parts (dividendes)",
  "2FU": "Dividendes des titres non cotés détenus dans un PEA ou un PEA-PME",
  "2TR": "Intérêts et autres produits de placement à revenu fixe",
  "2TS": "Autres revenus distribués et assimilés",
};

const OTHER_INCOME = {
  "2GO": "Revenus de structures soumises hors de France à un régime fiscal privilégié",
  "2TT": "Intérêts des prêts participatifs et des minibons",
  "2TQ": "Intérêts des obligations remboursables en actions détenues dans un PEA-PME",
  "2TZ": "Produits des plans d'épargne retraite, sortie en capital",
};

const CAPITAL_GAINS = {
  "3VG": "Plus-value sans application d'abattement",
  "3VH": "Moins-value de l'année",
};

const LEVIES_PAID_BY_THE_BANK = {
  "2BH": "Revenus ci-dessus déjà soumis aux prélèvements sociaux, avec CSG déductible",
  "2CG": "Revenus ci-dessus déjà soumis aux prélèvements sociaux, sans CSG déductible",
  "2DF": "Autres revenus déjà soumis aux prélèvements sociaux, avec CSG déductible",
  "2DG": "Revenus déjà soumis au seul prélèvement de solidarité de 7,5 %",
  "2DI": "Revenus soumis au seul prélèvement de solidarité, à soumettre à la CSG et à la CRDS",
};

const FOREIGN_INVESTMENTS = {
  "2AB": "Crédits d'impôt sur valeurs étrangères",
  "2DM": "Impatriés : revenus perçus à l'étranger exonérés (abattement de 50 %)",
};

export function InvestmentFields() {
  const { texts, loanLossHeaders, investmentLossHeaders } = useTaxForm().validation;
  return (
    <>
      <AmountFields labels={MAIN_INCOME} />
      <FormSubsection title="Autres produits de placement">
        <AmountFields labels={OTHER_INCOME} />
        <GroupLabel>Pertes sur prêts participatifs et minibons non encore déduites</GroupLabel>
        <BoxGrid
          rows={[{ label: "Perte restante", codes: LOAN_LOSS_BOXES }]}
          columns={loanLossHeaders}
        />
      </FormSubsection>
      <FormSubsection title="Assurance-vie et contrats de capitalisation">
        <LifeInsuranceFields />
      </FormSubsection>
      <FormSubsection title="Plus-values de cession de valeurs mobilières">
        <AmountFields labels={CAPITAL_GAINS} />
      </FormSubsection>
      <CheckboxField code="2OP">
        Option pour le barème progressif de l&apos;ensemble des revenus et gains
      </CheckboxField>
      <AmountField code="2CK">Prélèvement forfaitaire non libératoire déjà versé</AmountField>
      <FormSubsection title="Prélèvements sociaux déjà payés à la banque">
        <AmountFields labels={LEVIES_PAID_BY_THE_BANK} />
        <Notice>{texts.socialLevies}</Notice>
      </FormSubsection>
      <FormSubsection title="Frais, déficits, crédits">
        <AmountField code="2CA">Frais et charges déductibles</AmountField>
        <GroupLabel>Déficits des années antérieures non encore déduits</GroupLabel>
        <BoxGrid
          rows={[{ label: "Déficit restant", codes: INVESTMENT_LOSS_BOXES }]}
          columns={investmentLossHeaders}
        />
        <AmountFields labels={FOREIGN_INVESTMENTS} />
      </FormSubsection>
    </>
  );
}
