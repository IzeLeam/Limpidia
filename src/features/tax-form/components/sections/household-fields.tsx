import { FAMILY_STATUSES, RESIDENCES } from "@/features/tax-form/answers";
import { type AnswerCode } from "@/features/tax-form/boxes";
import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import {
  CheckboxField,
  CheckboxFields,
} from "@/features/tax-form/components/fields/checkbox-field";
import { CountField } from "@/features/tax-form/components/fields/field";
import { FieldPair } from "@/features/tax-form/components/fields/field-pair";
import { FormSubsection } from "@/features/tax-form/components/fields/form-section";
import { GroupLabel } from "@/features/tax-form/components/fields/labels";
import { Notice } from "@/features/tax-form/components/fields/messages";
import { SelectField } from "@/features/tax-form/components/fields/select-field";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";
import { DEPENDANT_BIRTH_YEARS } from "@/features/tax-form/grid-rows";
import { entriesOf } from "@/lib/entries-of";

const ORDINALS = ["1er", "2e", "3e", "4e", "5e", "6e"];

const FAMILY_STATUS_OPTIONS = Object.fromEntries(
  Object.entries(FAMILY_STATUSES).map(([code, name]) => [code, `${code} — ${name}`]),
);

const DEPENDANTS = {
  "0CF": "Enfants mineurs ou handicapés à charge",
  "0CG": "dont titulaires de la carte d'invalidité",
  "0CH": "Enfants en résidence alternée",
  "0CI": "dont titulaires de la carte d'invalidité",
  "0CR": "Autres personnes invalides vivant sous votre toit",
  "0DJ": "Enfants majeurs célibataires rattachés",
  "0DN": "Personnes rattachées au titre d'enfants mariés ou chargés de famille",
};

const EXTRA_HALF_SHARES = {
  "0AL": "L — Vivant seul, a élevé seul un enfant pendant au moins cinq ans",
  "0AN": (
    <>
      N — Ne vivait pas seul au 1<sup>er</sup> janvier
    </>
  ),
  "0AP": "P — Déclarant 1 invalide (pension d'au moins 40 % ou carte d'invalidité)",
  "0AF": "F — Déclarant 2 invalide",
  "0AW": "W — Personne seule de plus de 74 ans, ancien combattant ou assimilé",
  "0AS": "S — Couple dont un membre de plus de 74 ans est ancien combattant",
  "0AG": "G — Pension de veuve de guerre",
};

export function HouseholdFields() {
  const { texts } = useTaxForm().validation;
  return (
    <>
      <SelectField
        code="familyStatus"
        label="Situation de famille"
        options={FAMILY_STATUS_OPTIONS}
      />
      <SelectField code="residence" label="Lieu de résidence" options={RESIDENCES} />
      <FieldPair
        label="Années de naissance"
        kind="year"
        boxes={[
          { code: "0DA", label: "Déclarant 1" },
          { code: "0DB", label: "Déclarant 2" },
        ]}
      />
      <CheckboxField code="0BT">
        Parent isolé vivant seul avec ses enfants ou des personnes invalides à charge
      </CheckboxField>
      <Notice>{texts["0BT"]}</Notice>

      <GroupLabel>Personnes à charge</GroupLabel>
      {entriesOf(DEPENDANTS).map(([code, label]) => (
        <DependantField key={code} code={code} label={label} />
      ))}

      <FormSubsection title="Demi-parts supplémentaires">
        <CheckboxFields labels={EXTRA_HALF_SHARES} />
      </FormSubsection>
    </>
  );
}

/** How many dependants of one kind, then the birth year of each when the official form asks for it. */
function DependantField({ code, label }: { code: AnswerCode; label: string }) {
  return (
    <>
      <CountField code={code}>{label}</CountField>
      <DependantBirthYears countCode={code} />
    </>
  );
}

function DependantBirthYears({ countCode }: { countCode: string }) {
  const { disabledBoxes } = useTaxForm().validation;
  const birthYears = DEPENDANT_BIRTH_YEARS.find(([code]) => code === countCode);
  if (!birthYears) return null;
  const [, label, yearCodes] = birthYears;
  const codes = yearCodes.filter((code) => !disabledBoxes.has(code));
  if (codes.length === 0) return null;
  return (
    <BoxGrid
      hideHeaders
      rows={[{ label, codes, kind: "year" }]}
      columns={ORDINALS.slice(0, Math.max(2, codes.length))}
    />
  );
}
