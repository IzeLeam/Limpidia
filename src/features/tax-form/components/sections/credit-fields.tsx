import { NEW_LEASE_BOXES, OLD_LEASE_BOXES, UNION_DUES_BOXES } from "@/features/tax-form/boxes";
import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { AmountFields } from "@/features/tax-form/components/fields/field";
import { FormSubsection } from "@/features/tax-form/components/fields/form-section";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";

import { ChildrenFields } from "./children-fields";
import { DonationFields } from "./donation-fields";
import { HomeHelpFields } from "./home-help-fields";
import { DECLARANTS_AND_DEPENDANTS } from "./members";

const LEASE_LEVELS = [
  "intermédiaire 15 %",
  "intermédiaire 20 %",
  "sociale 35 %",
  "sociale 40 %",
  "très sociale 65 %",
];

const RISK_PREVENTION_WORKS = {
  "7WL": "Dans l'habitation principale",
  "7WR": "Dans des logements donnés en location",
};

const OUTSIDE_THE_FORM = {
  otherReductions: "Autres réductions d'impôt, montant calculé (hors formulaire)",
  otherCredits: "Autres crédits d'impôt, montant calculé (hors formulaire)",
};

export function CreditFields() {
  const { texts } = useTaxForm().validation;
  return (
    <>
      <FormSubsection title="Dons">
        <DonationFields />
      </FormSubsection>
      <FormSubsection title="Cotisations syndicales">
        <BoxGrid
          rows={[{ label: "Cotisations versées", codes: UNION_DUES_BOXES }]}
          columns={DECLARANTS_AND_DEPENDANTS}
        />
      </FormSubsection>
      <FormSubsection title="Emploi à domicile, hébergement en établissement">
        <HomeHelpFields />
      </FormSubsection>
      <FormSubsection title="Enfants : garde, scolarité">
        <ChildrenFields />
      </FormSubsection>
      <FormSubsection title="Prestation compensatoire">
        <AmountFields
          labels={{
            "7WN": texts.label7WN,
            "7WO": "Montant total décidé par le jugement ou la convention",
            "7WM": "Capital versé en substitution d'une rente",
            "7WP": texts.label7WP,
          }}
        />
      </FormSubsection>
      <FormSubsection title="Loc'Avantages">
        <BoxGrid
          rows={[
            { label: "Conventions enregistrées jusqu'au 31.12.2025", codes: OLD_LEASE_BOXES },
            { label: "Conventions enregistrées à partir du 1.1.2026", codes: NEW_LEASE_BOXES },
          ]}
          columns={LEASE_LEVELS}
        />
      </FormSubsection>
      <FormSubsection title="Travaux de prévention des risques technologiques">
        <AmountFields labels={RISK_PREVENTION_WORKS} />
      </FormSubsection>
      <AmountFields labels={OUTSIDE_THE_FORM} />
    </>
  );
}
