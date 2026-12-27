import { test } from "node:test";
import assert from "node:assert/strict";
import { ANNEES, aReporter, champsOfficiels, ecarts, nettoyer, nettoyerPartiel, valider, vierge } from "./formulaire.ts";

test("an empty box is a zero, and a zero is stored empty, even in files saved before", () => {
  assert.equal(vierge()["1AJ"], "");
  const s = nettoyer({ "1AJ": "30000", "1BJ": "0", "7UF": "0,00", "0CF": "0", "4BE": " " });
  assert.deepEqual([s["1AJ"], s["1BJ"], s["7UF"], s["0CF"], s["4BE"]], ["30000", "", "", "", ""]);
  assert.deepEqual(ecarts(s, { ...s, ...nettoyerPartiel({ "1AJ": "0", "7UF": "0" }) }), { "1AJ": "" });
});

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
  const s = nettoyer({ "1AJ": "1000", "2OP": "oui", inconnu: "x", "1BJ": 5, annee: "2026", situation: "M", "8HV": "9".repeat(33) });
  assert.equal(s["1AJ"], "1000");
  assert.equal(s["2OP"], false);
  assert.equal(s["1BJ"], "");
  assert.equal(s.annee, vierge().annee);
  assert.equal(s.situation, "M");
  assert.equal(s["8HV"], "");
  assert.equal("inconnu" in s, false);
  assert.deepEqual(nettoyerPartiel(["1AJ"]), {});
  assert.deepEqual(nettoyerPartiel({ __proto__: { "1AJ": "1" }, "1AK": "2" }), { "1AK": "2" });
});

test("ecarts ne garde que les cases qui diffèrent du dossier", () => {
  const base = { ...vierge(), "1AJ": "30000" };
  assert.deepEqual(ecarts(base, { ...base, "1AJ": "32000", "2OP": true }), { "1AJ": "32000", "2OP": true });
  assert.deepEqual(ecarts(base, base), {});
});

test("aReporter : cases remplies et utiles, arrondies, dans l'ordre des rubriques", () => {
  const s = { ...vierge(), "7UF": "150,60", "1AJ": "42 000,4", "0XX": "8000", "0CF": "2", "2OP": true, "1BJ": "1000", "4BE": "0,00", "8HV": "" };
  const lignes = aReporter(s, valider(s).ignores);
  assert.deepEqual(lignes.map((l) => [l.code, l.valeur]), [["0CF", "2"], ["1AJ", "42000"], ["2OP", "cochée"], ["0XX", "8000"], ["7UF", "151"]]);
  assert.equal(lignes[3].rubrique, "Revenus exceptionnels");
});

test("champsOfficiels : noms et valeurs du formulaire officiel, cases sans objet écartées", () => {
  const s = { ...vierge(), situation: "C", residence: "G", "0DA": "1985", "1AJ": "42 000,4", "1BJ": "1000", "2OP": true, "6NS": "900", "6PS": "4000", autresCredits: "50" };
  assert.deepEqual(champsOfficiels(s, valider(s).ignores), [
    ["pre_situation_famille", "C"], ["pre_situation_residence", "G"],
    ["0DA", "1985"], ["1AJ", "42000"], ["2OP", "1"], ["6NS", "900"], ["APS", "4000"], ["BPS", "0"], ["CPS", "0"], ["DPS", "0"],
  ]);
});

test("années de naissance : une case par personne à charge, contrôlée et reportée", () => {
  const s = { ...vierge(), "0CF": "2", "0F0": "2015", "0F1": "2", "0F2": "2020" };
  const v = valider(s);
  assert.deepEqual(Object.keys(v.erreurs), ["0F1"]);
  assert.equal(v.ignores.has("0F2"), true);
  assert.deepEqual(aReporter({ ...s, "0F1": "" }, v.ignores).map((l) => l.code), ["0CF", "0F0"]);
});

test("incompatibilités refusées par le site officiel", () => {
  const cles = (x: object) => Object.keys(valider({ ...vierge(), ...x }).erreurs);
  assert.deepEqual(cles({ "3VG": "100", "3VH": "50" }), ["3VH"]);
  assert.deepEqual(cles({ "2TT": "100", "2TX": "50" }), ["2TU"]);
  assert.deepEqual(cles({ "2UU": "100", "2VV": "50" }), ["2UU"]);
});

test("8TK laissée vide : le total des revenus étrangers avec crédit est reporté", () => {
  const s = { ...vierge(), "1AF": "3000", "1BF": "900", "4BK": "500" };
  const v = valider(s);
  assert.match(v.textes["8TK"], /3\s500/);
  assert.equal(aReporter(s, v.ignores).find((l) => l.code === "8TK")?.valeur, "3500");
  assert.equal(valider({ ...s, "8TK": "3500" }).textes["8TK"], "");
});

test("2027 : scolarité sans objet ; exception des retraités réservée aux revenus 2026", () => {
  const s = { ...vierge(), "0CF": "1", "7EC": "1", "1AS": "40000", nonImposable2025: true };
  const v2027 = valider({ ...s, annee: "2027" });
  assert.equal(v2027.ignores.has("7EC"), true);
  assert.equal(v2027.resultat?.abattementPensions, 4000);
  const v2026 = valider({ ...s, annee: "2026" });
  assert.equal(v2026.ignores.has("7EC"), false);
  assert.equal(v2026.ignores.has("nonImposable2025"), true);
});

// Les conditions de vente promettent la saison N jusqu'au 31 décembre N inclus, et l'accès suit le millésime le plus récent :
// en ajouter un plus tôt fermerait Plus aux clients. 2027, première saison vendue, n'en a coupé aucun.
test("un nouveau millésime n'ouvre pas avant le 1er janvier de son année", () => {
  assert.ok(ANNEES[0] === "2027" || Date.now() >= Date.parse(`${ANNEES[0]}-01-01T00:00:00+01:00`), `${ANNEES[0]} ouvre trop tôt`);
});

test("answers the official site refuses get a notice, without stopping the estimate", () => {
  const notices = (x: object) => { const v = valider({ ...vierge(), ...x }); assert.ok(v.resultat); return Object.keys(v.notices); };
  assert.deepEqual(notices({ "1AJ": "30000", "7DB": "500", "7DR": "100", "1AK": "4000" }), []);
  assert.deepEqual(notices({ "7DR": "100" }), ["7DR"]);
  assert.deepEqual(notices({ "7WN": "900", "7WO": "800" }), ["7WN"]);
  assert.deepEqual(notices({ "7WN": "900" }), ["7WN"]);
  assert.deepEqual(notices({ "1AK": "4000" }), ["1AK"]);
  assert.deepEqual(notices({ "1AR": "1000" }), ["1AR"]);
});

test("war widows' extra share: widowed households only", () => {
  const parts = (situation: string) => valider({ ...vierge(), situation, "0DA": "1940", "0AG": true }).resultat?.parts;
  assert.deepEqual([parts("V"), parts("C")], [1.5, 1]);
});
