import assert from "node:assert/strict";

import { test } from "vitest";

import {
  TAX_YEARS,
  declarationLines,
  officialFields,
  changedAnswers,
  sanitizeAnswers,
  sanitizePartialAnswers,
  validateAnswers,
  blankAnswers,
} from "./model";

test("an empty box is a zero, and a zero is stored empty, even in files saved before", () => {
  assert.equal(blankAnswers()["1AJ"], "");
  const s = sanitizeAnswers({ "1AJ": "30000", "1BJ": "0", "7UF": "0,00", "0CF": "0", "4BE": " " });
  assert.deepEqual([s["1AJ"], s["1BJ"], s["7UF"], s["0CF"], s["4BE"]], ["30000", "", "", "", ""]);
  assert.deepEqual(
    changedAnswers(s, { ...s, ...sanitizePartialAnswers({ "1AJ": "0", "7UF": "0" }) }),
    { "1AJ": "" },
  );
});

test("un dossier vierge se calcule sans erreur, impôt nul", () => {
  const v = validateAnswers(blankAnswers());
  assert.equal(v.ok, true);
  assert.equal(v.result?.netTax, 0);
});

test("salaire seul : même résultat que le moteur, vide compté comme 0", () => {
  const r = validateAnswers({ ...blankAnswers(), "1AJ": "30 000", "1BJ": "" }).result;
  assert.ok(r);
  assert.equal(r.taxableIncome, 27000);
  assert.ok(r.netTax > 0);
});

test("les erreurs bloquent le calcul et sont rattachées à leur case", () => {
  const v = validateAnswers({ ...blankAnswers(), "1AJ": "abc", "0CF": "1,5", "0DA": "1850" });
  assert.equal(v.ok, false);
  assert.equal(v.result, null);
  assert.deepEqual(Object.keys(v.errors).sort(), ["0CF", "0DA", "1AJ"]);
});

test("les cases du déclarant 2 sont ignorées pour une personne seule", () => {
  const v = validateAnswers({ ...blankAnswers(), "1BJ": "abc" });
  assert.equal(v.disabledBoxes.has("1BJ"), true);
  assert.equal(v.ok, true);
});

test("nettoyer écarte les clés inconnues et les types inattendus", () => {
  const s = sanitizeAnswers({
    "1AJ": "1000",
    "2OP": "oui",
    inconnu: "x",
    "1BJ": 5,
    taxYear: "2026",
    familyStatus: "M",
    "8HV": "9".repeat(33),
  });
  assert.equal(s["1AJ"], "1000");
  assert.equal(s["2OP"], false);
  assert.equal(s["1BJ"], "");
  assert.equal(s.taxYear, blankAnswers().taxYear);
  assert.equal(s.familyStatus, "M");
  assert.equal(s["8HV"], "");
  assert.equal("inconnu" in s, false);
  assert.deepEqual(sanitizePartialAnswers(["1AJ"]), {});
  assert.deepEqual(sanitizePartialAnswers({ __proto__: { "1AJ": "1" }, "1AK": "2" }), {
    "1AK": "2",
  });
});

test("ecarts ne garde que les cases qui diffèrent du dossier", () => {
  const base = { ...blankAnswers(), "1AJ": "30000" };
  assert.deepEqual(changedAnswers(base, { ...base, "1AJ": "32000", "2OP": true }), {
    "1AJ": "32000",
    "2OP": true,
  });
  assert.deepEqual(changedAnswers(base, base), {});
});

test("aReporter : cases remplies et utiles, arrondies, dans l'ordre des rubriques", () => {
  const s = {
    ...blankAnswers(),
    "7UF": "150,60",
    "1AJ": "42 000,4",
    "0XX": "8000",
    "0CF": "2",
    "2OP": true,
    "1BJ": "1000",
    "4BE": "0,00",
    "8HV": "",
  };
  const rows = declarationLines(s, validateAnswers(s).disabledBoxes);
  assert.deepEqual(
    rows.map((l) => [l.code, l.value]),
    [
      ["0CF", "2"],
      ["1AJ", "42000"],
      ["2OP", "cochée"],
      ["0XX", "8000"],
      ["7UF", "151"],
    ],
  );
  assert.equal(rows[3].heading, "Revenus exceptionnels");
});

test("champsOfficiels : noms et valeurs du formulaire officiel, cases sans objet écartées", () => {
  const s = {
    ...blankAnswers(),
    familyStatus: "C",
    residence: "G",
    "0DA": "1985",
    "1AJ": "42 000,4",
    "1BJ": "1000",
    "2OP": true,
    "6NS": "900",
    "6PS": "4000",
    otherCredits: "50",
  };
  assert.deepEqual(officialFields(s, validateAnswers(s).disabledBoxes), [
    ["pre_situation_famille", "C"],
    ["pre_situation_residence", "G"],
    ["0DA", "1985"],
    ["1AJ", "42000"],
    ["2OP", "1"],
    ["6NS", "900"],
    ["APS", "4000"],
    ["BPS", "0"],
    ["CPS", "0"],
    ["DPS", "0"],
  ]);
});

test("années de naissance : une case par personne à charge, contrôlée et reportée", () => {
  const s = { ...blankAnswers(), "0CF": "2", "0F0": "2015", "0F1": "2", "0F2": "2020" };
  const v = validateAnswers(s);
  assert.deepEqual(Object.keys(v.errors), ["0F1"]);
  assert.equal(v.disabledBoxes.has("0F2"), true);
  assert.deepEqual(
    declarationLines({ ...s, "0F1": "" }, v.disabledBoxes).map((l) => l.code),
    ["0CF", "0F0"],
  );
});

test("incompatibilités refusées par le site officiel", () => {
  const keys = (x: object) => Object.keys(validateAnswers({ ...blankAnswers(), ...x }).errors);
  assert.deepEqual(keys({ "3VG": "100", "3VH": "50" }), ["3VH"]);
  assert.deepEqual(keys({ "2TT": "100", "2TX": "50" }), ["2TU"]);
  assert.deepEqual(keys({ "2UU": "100", "2VV": "50" }), ["2UU"]);
});

test("8TK laissée vide : le total des revenus étrangers avec crédit est reporté", () => {
  const s = { ...blankAnswers(), "1AF": "3000", "1BF": "900", "4BK": "500" };
  const v = validateAnswers(s);
  assert.match(v.texts["8TK"], /3\s500/);
  assert.equal(declarationLines(s, v.disabledBoxes).find((l) => l.code === "8TK")?.value, "3500");
  assert.equal(validateAnswers({ ...s, "8TK": "3500" }).texts["8TK"], "");
});

test("2027 : scolarité sans objet ; exception des retraités réservée aux revenus 2026", () => {
  const s = { ...blankAnswers(), "0CF": "1", "7EC": "1", "1AS": "40000", notTaxable2025: true };
  const v2027 = validateAnswers({ ...s, taxYear: "2027" });
  assert.equal(v2027.disabledBoxes.has("7EC"), true);
  assert.equal(v2027.result?.pensionAllowance, 4000);
  const v2026 = validateAnswers({ ...s, taxYear: "2026" });
  assert.equal(v2026.disabledBoxes.has("7EC"), false);
  assert.equal(v2026.disabledBoxes.has("notTaxable2025"), true);
});

// Les conditions de vente promettent la saison N jusqu'au 31 décembre N inclus, et l'accès suit le millésime le plus récent :
// en ajouter un plus tôt fermerait Plus aux clients. 2027, première saison vendue, n'en a coupé aucun.
test("un nouveau millésime n'ouvre pas avant le 1er janvier de son année", () => {
  assert.ok(
    TAX_YEARS[0] === "2027" || Date.now() >= Date.parse(`${TAX_YEARS[0]}-01-01T00:00:00+01:00`),
    `${TAX_YEARS[0]} ouvre trop tôt`,
  );
});

test("answers the official site refuses get a notice, without stopping the estimate", () => {
  const notices = (x: object) => {
    const v = validateAnswers({ ...blankAnswers(), ...x });
    assert.ok(v.result);
    return Object.keys(v.notices);
  };
  assert.deepEqual(notices({ "1AJ": "30000", "7DB": "500", "7DR": "100", "1AK": "4000" }), []);
  assert.deepEqual(notices({ "7DR": "100" }), ["7DR"]);
  assert.deepEqual(notices({ "7WN": "900", "7WO": "800" }), ["7WN"]);
  assert.deepEqual(notices({ "7WN": "900" }), ["7WN"]);
  assert.deepEqual(notices({ "1AK": "4000" }), ["1AK"]);
  assert.deepEqual(notices({ "1AR": "1000" }), ["1AR"]);
});

test("war widows' extra share: widowed households only", () => {
  const shares = (familyStatus: string) =>
    validateAnswers({ ...blankAnswers(), familyStatus, "0DA": "1940", "0AG": true }).result?.shares;
  assert.deepEqual([shares("V"), shares("C")], [1.5, 1]);
});
