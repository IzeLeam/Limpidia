import { test } from "node:test";
import assert from "node:assert/strict";
import { CASES, NUMERIQUES, SITUATIONS, valider, vierge } from "./formulaire.ts";
import { QUESTIONS, accorder, avancee, codesDe, effets, lignesListe, parcours, remplie, reponse } from "./guide.ts";

const ids = (s = vierge(), coches: string[] = [], choix = {}) => parcours(s, coches, choix).map((q) => q.id);
const question = (id: string) => QUESTIONS.find((q) => q.id === id)!;

test("chaque case écrite par le guide existe dans le formulaire, une seule fois", () => {
  const codes = QUESTIONS.flatMap(codesDe);
  for (const c of codes) assert.ok(c === "situation" || CASES.includes(c) || NUMERIQUES.includes(c), c);
  for (const o of question("situation").options!) assert.ok(String(o.ecrit.situation) in SITUATIONS);
  const champs = QUESTIONS.flatMap((q) => (q.champs ?? []).map((c) => c.code));
  assert.equal(new Set(champs).size, champs.length);
});

test("les questions suivent les réponses", () => {
  assert.deepEqual(ids(), ["situation", "salaire", "enfants", "liste", "preleve"]);
  assert.deepEqual(ids({ ...vierge(), situation: "M" }), ["situation", "salaire", "salaire2", "enfants", "liste", "preleve"]);
  const parent = { ...vierge(), "0CF": "1" };
  assert.ok(ids(parent).includes("isole"));
  assert.ok(!ids(parent, [], { situation: "union" }).includes("isole"));
  assert.ok(!ids({ ...parent, situation: "M" }).includes("isole"));
  assert.ok(ids(vierge(), ["dons"]).includes("dons"));
  assert.ok(!ids(vierge(), ["garde"]).includes("garde")); // cochée, mais plus d'enfant
  assert.ok(!lignesListe(vierge()).some((q) => q.id === "etudes"));
  assert.ok(lignesListe({ ...parent, annee: "2026" }).some((q) => q.id === "etudes"));
  assert.ok(!lignesListe({ ...parent, annee: "2027" }).some((q) => q.id === "etudes")); // réduction supprimée
  const retraite = { ...vierge(), "1AS": "20000" };
  assert.ok(ids({ ...retraite, annee: "2027" }, ["retraite"]).includes("retraite2025"));
  assert.ok(!ids({ ...retraite, annee: "2026" }, ["retraite"]).includes("retraite2025"));
});

test("les effets s'additionnent jusqu'à l'impôt du dossier", () => {
  const s = { ...vierge(), situation: "M", "1AJ": "42000", "1BJ": "28000", "0CF": "2", "7UF": "300", "7DB": "1200", "8HV": "2000" };
  const qs = parcours(s, ["dons", "domicile"]);
  const e = effets(s, qs);
  assert.equal(e.reduce<number>((t, x) => t + (x ?? 0), 0), Math.round(valider(s).resultat!.impotNet));
  const de = (id: string) => e[qs.findIndex((q) => q.id === id)]!;
  assert.ok(de("salaire") > 0);
  assert.ok(de("enfants") < 0);
  assert.equal(de("domicile"), -600);
  assert.equal(de("preleve"), 0);
});

test("une réponse devenue impossible est vidée, pas celle en cours", () => {
  const s = { ...vierge(), "1AJ": "30000", "0CF": "1", "7GA": "900", "7GB": "900" };
  assert.equal(valider(s).ok, false);
  const n = accorder(s, question("enfants"));
  assert.equal(valider(n).ok, true);
  assert.equal(n["7GA"], "0");
  assert.equal(n["1AJ"], "30000");
  assert.equal(accorder(s, question("garde"))["7GA"], "900");
});

test("la progression avance toujours, quoi qu'on coche", () => {
  const peu = parcours(vierge(), []);
  const plein = parcours({ ...vierge(), "0CF": "1" }, QUESTIONS.map((q) => q.id));
  assert.equal(avancee(peu, "situation"), 0);
  assert.equal(avancee(peu, "liste"), avancee(plein, "liste"));
  const pas = [...plein.map((q) => avancee(plein, q.id)), avancee(plein, "fin")];
  assert.ok(pas.every((x, i) => i === 0 || x > pas[i - 1]));
});

test("la réponse tient en quelques mots", () => {
  const s = { ...vierge(), situation: "D", "0CF": "2", "0CH": "1", "6NS": "1000", "6PS": "4000" };
  assert.equal(reponse(s, question("situation")), "Divorcé(e) ou séparé(e)");
  assert.equal(reponse(vierge(), question("situation"), { situation: "union" }), "En couple, sans mariage ni pacs");
  assert.equal(reponse(s, question("enfants")), "3 enfants");
  assert.match(reponse(s, question("per")), /^1\s000\s€$/);
  assert.equal(remplie(s, question("per")), true);
  assert.equal(remplie(vierge(), question("situation")), false);
});
