import { test, expect } from "vitest";

import { blankAnswers, changedAnswers } from "./answers";
import { sanitizePartialAnswers, sanitizeAnswers } from "./stored-answers";

test("an empty box is a zero, and a zero is stored empty, even in files saved before", () => {
  expect(blankAnswers()["1AJ"]).toBe("");
  const answers = sanitizeAnswers({
    "1AJ": "30000",
    "1BJ": "0",
    "7UF": "0,00",
    "0CF": "0",
    "4BE": " ",
  });
  expect([
    answers["1AJ"],
    answers["1BJ"],
    answers["7UF"],
    answers["0CF"],
    answers["4BE"],
  ]).toStrictEqual(["30000", "", "", "", ""]);
  expect(
    changedAnswers(answers, { ...answers, ...sanitizePartialAnswers({ "1AJ": "0", "7UF": "0" }) }),
  ).toStrictEqual({ "1AJ": "" });
});

test("sanitising drops unknown keys and unexpected types", () => {
  const answers = sanitizeAnswers({
    "1AJ": "1000",
    "2OP": "oui",
    unknown: "x",
    "1BJ": 5,
    taxYear: "2026",
    familyStatus: "M",
    "8HV": "9".repeat(33),
  });
  expect(answers["1AJ"]).toBe("1000");
  expect(answers["2OP"]).toBe(false);
  expect(answers["1BJ"]).toBe("");
  expect(answers.taxYear).toBe(blankAnswers().taxYear);
  expect(answers.familyStatus).toBe("M");
  expect(answers["8HV"]).toBe("");
  expect("unknown" in answers).toBe(false);
  expect(sanitizePartialAnswers(["1AJ"])).toStrictEqual({});
  expect(sanitizePartialAnswers({ __proto__: { "1AJ": "1" }, "1AK": "2" })).toStrictEqual({
    "1AK": "2",
  });
});

test("reads a tax file saved with the former keys", () => {
  const answers = sanitizeAnswers({
    annee: "2026",
    situation: "V",
    autresRevenus: "1200",
    autresReductions: "10",
    autresCredits: "20",
    nonImposable2025: true,
  });
  expect(answers.familyStatus).toBe("V");
  expect(answers.otherIncome).toBe("1200");
  expect(answers.otherReductions).toBe("10");
  expect(answers.otherCredits).toBe("20");
  expect(answers.notTaxable2025).toBe(true);
});
