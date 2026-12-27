import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { test } from "vitest";

import { parseAmount, validateAnswers, blankAnswers, type Answers } from "./model";

// Foyers inventés, réponses du simulateur officiel 2026 (modèle simplifié) relevées les 26 et 27 décembre 2026.
type Profile = { fields: Record<string, string>; expected: Record<string, number> };
const profiles: Record<string, Profile> = JSON.parse(
  readFileSync(new URL("./official-2026.json", import.meta.url), "utf8"),
);

for (const [name, { fields, expected }] of Object.entries(profiles)) {
  test(`simulateur officiel 2026 : ${name}`, () => {
    const s: Answers = { ...blankAnswers(), taxYear: "2026" };
    for (const [field, value] of Object.entries(fields)) {
      const k = field
        .replace("pre_situation_famille", "familyStatus")
        .replace("pre_situation_residence", "residence")
        .replace(/^AP(?=[STU]$)/, "6P");
      s[k] = typeof s[k] === "boolean" ? value === "1" : value;
    }
    const r = validateAnswers(s).result;
    assert.ok(r);
    // Le site officiel compte l'acompte de 12,8 % (2CK) dans l'impôt net, nous dans le paiement
    const ours = {
      ...r,
      netTax: r.netTax - parseAmount(s["2CK"]),
      totalBalance: r.balance + r.leviesBalance,
    } as unknown as Record<string, number>;
    assert.deepEqual(Object.fromEntries(Object.keys(expected).map((k) => [k, ours[k]])), expected);
  });
}
