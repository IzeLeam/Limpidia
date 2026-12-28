import { test, expect } from "vitest";

import { blankAnswers } from "./answers";
import { declarationLines, officialFields } from "./declaration-lines";
import { validateAnswers } from "./validation";

test("declaration lines: filled and useful boxes, rounded, in the order of the headings", () => {
  const answers = {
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
  const rows = declarationLines(answers, validateAnswers(answers).disabledBoxes);
  expect(rows.map((l) => [l.code, l.value])).toStrictEqual([
    ["0CF", "2"],
    ["1AJ", "42000"],
    ["2OP", "cochée"],
    ["0XX", "8000"],
    ["7UF", "151"],
  ]);
  expect(rows[3].heading).toBe("Revenus exceptionnels");
});

test("official fields: names and values of the official form, without the disabled boxes", () => {
  const answers = {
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
  expect(officialFields(answers, validateAnswers(answers).disabledBoxes)).toStrictEqual([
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

test("birth years: one box per dependant, checked and declared", () => {
  const answers = { ...blankAnswers(), "0CF": "2", "0F0": "2015", "0F1": "2", "0F2": "2020" };
  const validation = validateAnswers(answers);
  expect(Object.keys(validation.errors)).toStrictEqual(["0F1"]);
  expect(validation.disabledBoxes.has("0F2")).toBe(true);
  expect(
    declarationLines({ ...answers, "0F1": "" }, validation.disabledBoxes).map((l) => l.code),
  ).toStrictEqual(["0CF", "0F0"]);
});

test("8TK left empty: the total of the foreign income with a tax credit is declared", () => {
  const answers = { ...blankAnswers(), "1AF": "3000", "1BF": "900", "4BK": "500" };
  const validation = validateAnswers(answers);
  expect(validation.texts["8TK"]).toMatch(/3\s500/);
  expect(
    declarationLines(answers, validation.disabledBoxes).find((l) => l.code === "8TK")?.value,
  ).toBe("3500");
  expect(validateAnswers({ ...answers, "8TK": "3500" }).texts["8TK"]).toBe("");
});
