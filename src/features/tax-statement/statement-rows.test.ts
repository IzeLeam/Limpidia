import { expect, test } from "vitest";

import { type TaxResult } from "@/features/tax-engine/compute-tax";
import { blankAnswers, type Answers, type PartialAnswers } from "@/features/tax-form/answers";
import { validateAnswers } from "@/features/tax-form/validation";

import { statementNotes } from "./statement-notes";
import { incomeRows, paymentRows, socialLevyRows, taxRows } from "./statement-rows";

function compute(changes: PartialAnswers): [TaxResult, Answers] {
  const answers = { ...blankAnswers(), ...changes };
  const { result } = validateAnswers(answers);
  if (!result) throw new Error("These answers should hold no error");
  return [result, answers];
}

const labelsOf = (rows: { label: string }[]) => rows.map((row) => row.label);

test("a blank tax file only shows the lines that structure the calculation", () => {
  const [result, answers] = compute({});
  expect(labelsOf(incomeRows(result, answers))).toEqual([
    "Salaires, déclarant 1",
    "Revenu net imposable",
    "Revenu fiscal de référence",
  ]);
  expect(statementNotes(result, answers)).toEqual([]);
});

test("each line that takes off or adds an amount appears with its sign", () => {
  const [result, answers] = compute({ "1AJ": "42000", "7UF": "300", "8HV": "3000" });
  expect(incomeRows(result, answers)[1]).toMatchObject({ kind: "detail" });
  expect(incomeRows(result, answers)[1].amount).toMatch(/^− 4\s200/);
  expect(labelsOf(taxRows(result, answers))).toContain("Dons aux œuvres (66 %)");
  expect(paymentRows(result, answers)[0].amount).toMatch(/^− 3\s000/);
});

test("social levies below the threshold are shown, then taken off", () => {
  const [result, answers] = compute({ "4BE": "300" });
  const rows = socialLevyRows(result, answers);
  expect(labelsOf(rows)).toContain("Non mis en recouvrement (inférieur à 61 €)");
  expect(rows.at(-1)).toMatchObject({ label: "Prélèvements sociaux", kind: "total" });
});
