import { CheckboxFields } from "@/features/tax-form/components/fields/checkbox-field";
import { AmountFields, CountField } from "@/features/tax-form/components/fields/field";
import { FieldPair } from "@/features/tax-form/components/fields/field-pair";

const HOME_HELP_AMOUNTS = {
  "7DB": "Sommes versées pour l'emploi d'un salarié à domicile",
  "7DR": "Aides perçues pour cet emploi (APA, PCH, CESU préfinancé…)",
};

const HOME_HELP_CONDITIONS = {
  "7DQ": "Vous employez directement un salarié à domicile pour la première fois cette année",
  "7DG":
    "Vous, votre conjoint ou une personne à charge êtes invalide (carte d'invalidité ou mention « invalidité »)",
};

export function HomeHelpFields() {
  return (
    <>
      <AmountFields labels={HOME_HELP_AMOUNTS} />
      <CountField code="7DL">
        Nombre d&apos;ascendants de plus de 65 ans bénéficiaires de l&apos;APA
      </CountField>
      <CheckboxFields labels={HOME_HELP_CONDITIONS} />
      <FieldPair
        label="Dépendance : frais d'hébergement en établissement"
        boxes={[
          {
            code: "7CD",
            label: (
              <>
                1<sup>re</sup> personne
              </>
            ),
          },
          {
            code: "7CE",
            label: (
              <>
                2<sup>e</sup> personne
              </>
            ),
          },
        ]}
      />
    </>
  );
}
