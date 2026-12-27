import { test } from "node:test";
import assert from "node:assert/strict";
import { explications } from "./explications.ts";
import {
  ANNEES, CASES, DEFICITS_RCM, FIN_PENSIONS, GARDE, GARDE_ALTERNEE, LIGNES_PAIEMENTS, LIGNES_PENSIONS, LIGNES_PER, LIGNES_SALAIRES, LOC_ANCIENS, LOC_NOUVEAUX,
  NAISSANCES_CHARGE, NUMERIQUES, PERTES_ASSURANCE_VIE, PERTES_PRETS, RENTES, RENTES_CI, REPORTS_DONS, SYNDICATS, codesLigne, parametres,
} from "./formulaire.ts";

// Une ligne de grille (ou une paire) est expliquée une fois, sous sa première case
const LIGNES = [
  ...[...LIGNES_SALAIRES, ...LIGNES_PENSIONS].map(([cle]) => codesLigne(cle)), ...LIGNES_PER.map(([, codes]) => codes),
  RENTES, RENTES_CI, DEFICITS_RCM, REPORTS_DONS, SYNDICATS, GARDE, GARDE_ALTERNEE, LOC_ANCIENS, LOC_NOUVEAUX,
  ["6GI", "6GJ"], ["6EL", "6EM"], ["7CD", "7CE"], ["7EA", "7EB"], ["7EC", "7ED"], ["7EF", "7EG"],
  ...LIGNES_PAIEMENTS.map(([, codes]) => codes), FIN_PENSIONS, PERTES_PRETS, PERTES_ASSURANCE_VIE,
];

for (const annee of ANNEES) {
  test(`${annee} : chaque case a son explication, une question puis une réponse courte`, () => {
    const e = explications(parametres(annee));
    const suivantes = new Set(LIGNES.flatMap((l) => l.slice(1)));
    for (const code of [...NUMERIQUES, ...CASES, "0DA", ...NAISSANCES_CHARGE.map(([, , codes]) => codes[0]), "situation", "residence"]) {
      assert.ok(e[code] || suivantes.has(code), `case ${code} sans explication`);
    }
    for (const [code, [situation, reponse]] of Object.entries(e)) {
      assert.match(situation, /\?$/, code);
      assert.ok(situation.length <= 90, `${code} : question de ${situation.length} signes`);
      assert.ok(reponse.length <= 215, `${code} : réponse de ${reponse.length} signes`);
      assert.doesNotMatch(reponse, /NaN|undefined|\b0\s€/, code);
    }
  });
}
