import { test } from "node:test";
import assert from "node:assert/strict";
import { dossiersNavigateur, ecarts, nettoyer, nettoyerPartiel, valider, vierge } from "./formulaire.ts";

test("un dossier vierge se calcule sans erreur, impôt nul", () => {
  const v = valider(vierge());
  assert.equal(v.ok, true);
  assert.equal(v.resultat?.impotNet, 0);
});

test("salaire seul : même résultat que le moteur, vide compté comme 0", () => {
  const r = valider({ ...vierge(), "1AJ": "30 000", "1BJ": "" }).resultat;
  assert.ok(r);
  assert.equal(r.rni, 27000);
  assert.ok(r.impotNet > 0);
});

test("les erreurs bloquent le calcul et sont rattachées à leur case", () => {
  const v = valider({ ...vierge(), "1AJ": "abc", "0CF": "1,5", "0DA": "1850" });
  assert.equal(v.ok, false);
  assert.equal(v.resultat, null);
  assert.deepEqual(Object.keys(v.erreurs).sort(), ["0CF", "0DA", "1AJ"]);
});

test("les cases du déclarant 2 sont ignorées pour une personne seule", () => {
  const v = valider({ ...vierge(), "1BJ": "abc" });
  assert.equal(v.ignores.has("1BJ"), true);
  assert.equal(v.ok, true);
});

test("nettoyer écarte les clés inconnues et les types inattendus", () => {
  const s = nettoyer({ "1AJ": "1000", "2OP": "oui", inconnu: "x", "1BJ": 5, annee: "1999", situation: "M", "8HV": "9".repeat(33) });
  assert.equal(s["1AJ"], "1000");
  assert.equal(s["2OP"], false);
  assert.equal(s["1BJ"], "0");
  assert.equal(s.annee, vierge().annee);
  assert.equal(s.situation, "M");
  assert.equal(s["8HV"], "0");
  assert.equal("inconnu" in s, false);
  assert.deepEqual(nettoyerPartiel(["1AJ"]), {});
  assert.deepEqual(nettoyerPartiel({ __proto__: { "1AJ": "1" }, "1AK": "2" }), { "1AK": "2" });
});

test("ecarts ne garde que les cases qui diffèrent du dossier", () => {
  const base = { ...vierge(), "1AJ": "30000" };
  assert.deepEqual(ecarts(base, { ...base, "1AJ": "32000", "2OP": true }), { "1AJ": "32000", "2OP": true });
  assert.deepEqual(ecarts(base, base), {});
});

test("reprise des dossiers de l'ancienne version (v2, puis v1 à défaut)", () => {
  const v2 = JSON.stringify({ courant: "a", sims: { a: { nom: "Maison", "1AJ": "42000", situation: "M" } } });
  assert.deepEqual(dossiersNavigateur(v2, null).map((d) => [d.nom, d.saisie["1AJ"], d.saisie.situation]), [["Maison", "42000", "M"]]);

  const v1 = JSON.stringify({ sims: { b: { nom: "Ancien", salaire1: "20000", situation: "couple", foncierRegime: "reel", foncierRecettes: "1000", foncierCharges: "3000", foncierInterets: "0" } } });
  const [d] = dossiersNavigateur(null, v1);
  assert.equal(d.saisie["1AJ"], "20000");
  assert.equal(d.saisie.situation, "M");
  assert.equal(d.saisie["4BC"], "2000"); // déficit hors intérêts : imputable sur le revenu global

  assert.deepEqual(dossiersNavigateur("pas du json", "{}"), []);
});
