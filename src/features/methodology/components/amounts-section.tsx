import { Paragraph, ProseSection } from "@/features/legal/components/prose";
import { AMOUNTS } from "@/features/methodology/amounts";
import { CURRENT_YEAR, PREVIOUS_YEAR } from "@/features/methodology/tax-years";

import { ComparisonTable } from "./comparison-table";

const ROWS = AMOUNTS.map(({ label, previous, current, source, isDeduced }) => ({
  label,
  values: [previous, current],
  note: isDeduced ? (
    <>
      {source}. <em className="font-semibold text-accent not-italic">À confirmer</em>
    </>
  ) : (
    source
  ),
}));

export function AmountsSection() {
  return (
    <ProseSection id="montants" title="Les montants utilisés">
      <Paragraph>
        Ce tableau est rempli par le calcul lui-même. Il montre donc toujours les chiffres
        réellement appliqués.
      </Paragraph>
      <ComparisonTable columns={["Montant", `${PREVIOUS_YEAR}`, `${CURRENT_YEAR}`]} rows={ROWS} />
    </ProseSection>
  );
}
