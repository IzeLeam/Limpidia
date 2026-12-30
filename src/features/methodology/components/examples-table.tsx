import { EXAMPLES, netTax } from "@/features/methodology/examples";
import { CURRENT_YEAR, PREVIOUS_YEAR } from "@/features/methodology/tax-years";
import { formatEuros } from "@/lib/format";

import { ComparisonTable } from "./comparison-table";

const ROWS = EXAMPLES.map(({ label, answers }) => ({
  label,
  values: [PREVIOUS_YEAR, CURRENT_YEAR].map((year) => formatEuros(netTax(answers, year))),
}));

/** The tax of a few households, with the previous rules and with the current ones. */
export function ExamplesTable() {
  return (
    <ComparisonTable
      caption="Impôt sur le revenu, pour les mêmes réponses"
      columns={["Situation", `Règles de ${PREVIOUS_YEAR}`, `Règles de ${CURRENT_YEAR}`]}
      rows={ROWS}
    />
  );
}
