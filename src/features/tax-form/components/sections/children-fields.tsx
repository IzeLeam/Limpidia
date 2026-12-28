import { CHILDCARE_BOXES, SHARED_CHILDCARE_BOXES } from "@/features/tax-form/boxes";
import { BoxGrid, type GridRow } from "@/features/tax-form/components/fields/box-grid";
import { AmountField } from "@/features/tax-form/components/fields/field";
import { GroupLabel } from "@/features/tax-form/components/fields/labels";
import { Notice } from "@/features/tax-form/components/fields/messages";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";

const CHILDCARE_ROWS: GridRow[] = [
  { label: "Enfant à charge", codes: CHILDCARE_BOXES },
  { label: "Enfant en résidence alternée", codes: SHARED_CHILDCARE_BOXES },
];

const SCHOOLING_ROWS: GridRow[] = [
  { label: "Collège", codes: ["7EA", "7EB"], kind: "count" },
  { label: "Lycée", codes: ["7EC", "7ED"], kind: "count" },
  { label: "Enseignement supérieur", codes: ["7EF", "7EG"], kind: "count" },
];

export function ChildrenFields() {
  const { texts } = useTaxForm().validation;
  return (
    <>
      <GroupLabel>Frais de garde des enfants de moins de 6 ans, nets des aides</GroupLabel>
      <BoxGrid rows={CHILDCARE_ROWS} columns={["1er enfant", "2e enfant", "3e enfant"]} />
      <GroupLabel>Enfants poursuivant des études : nombre</GroupLabel>
      <BoxGrid rows={SCHOOLING_ROWS} columns={["à charge", "en résidence alternée"]} />
      <Notice>{texts.schooling}</Notice>
      <AmountField code="7GZ">
        Primes des contrats de rente-survie et d&apos;épargne handicap
      </AmountField>
    </>
  );
}
