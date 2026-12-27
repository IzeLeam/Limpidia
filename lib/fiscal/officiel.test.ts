import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lire, valider, vierge, type Saisie } from "./formulaire.ts";

// Foyers inventés, réponses du simulateur officiel 2026 (modèle simplifié) relevées les 26 et 27 décembre 2026.
type Profil = { champs: Record<string, string>; attendu: Record<string, number> };
const profils: Record<string, Profil> = JSON.parse(readFileSync(new URL("./officiel-2026.json", import.meta.url), "utf8"));

for (const [nom, { champs, attendu }] of Object.entries(profils)) {
  test(`simulateur officiel 2026 : ${nom}`, () => {
    const s: Saisie = { ...vierge(), annee: "2026" };
    for (const [cle, valeur] of Object.entries(champs)) {
      const k = cle.replace("pre_situation_famille", "situation").replace("pre_situation_residence", "residence").replace(/^AP(?=[STU]$)/, "6P");
      s[k] = typeof s[k] === "boolean" ? valeur === "1" : valeur;
    }
    const r = valider(s).resultat;
    assert.ok(r);
    // Le site officiel compte l'acompte de 12,8 % (2CK) dans l'impôt net, nous dans le paiement
    const nous = { ...r, impotNet: r.impotNet - lire(s["2CK"]), soldeTotal: r.solde + r.soldePs } as unknown as Record<string, number>;
    assert.deepEqual(Object.fromEntries(Object.keys(attendu).map((k) => [k, nous[k]])), attendu);
  });
}
