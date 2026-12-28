import { DONATION_CARRY_BOXES } from "@/features/tax-form/boxes";
import { BoxGrid } from "@/features/tax-form/components/fields/box-grid";
import { AmountFields } from "@/features/tax-form/components/fields/field";
import { GroupLabel } from "@/features/tax-form/components/fields/labels";
import { useTaxForm } from "@/features/tax-form/components/tax-form-context";

export function DonationFields() {
  const { texts, donationCarryHeaders } = useTaxForm().validation;
  return (
    <>
      <AmountFields
        labels={{
          "7UD": "Dons aux organismes d'aide aux personnes en difficulté",
          "7VA": "Dons aux mêmes organismes établis dans l'Union européenne",
          "7UQ": texts.label7UQ,
          "7UF": "Dons aux œuvres d'intérêt général et d'utilité publique",
          "7VC": "Dons aux mêmes organismes établis dans l'Union européenne",
          "7UH": "Dons et cotisations aux partis politiques",
        }}
      />
      <GroupLabel>Excédents de dons des années précédentes, non encore utilisés</GroupLabel>
      <BoxGrid
        rows={[{ label: "Montant restant à reporter", codes: DONATION_CARRY_BOXES }]}
        columns={donationCarryHeaders}
      />
    </>
  );
}
