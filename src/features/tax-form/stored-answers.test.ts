import assert from "node:assert/strict";

import { test } from "vitest";

import { blankAnswers, changedAnswers } from "./answers";
import { sanitizePartialAnswers, sanitizeAnswers } from "./stored-answers";

test("an empty box is a zero, and a zero is stored empty, even in files saved before", () => {
  assert.equal(blankAnswers()["1AJ"], "");
  const answers = sanitizeAnswers({
    "1AJ": "30000",
    "1BJ": "0",
    "7UF": "0,00",
    "0CF": "0",
    "4BE": " ",
  });
  assert.deepEqual(
    [answers["1AJ"], answers["1BJ"], answers["7UF"], answers["0CF"], answers["4BE"]],
    ["30000", "", "", "", ""],
  );
  assert.deepEqual(
    changedAnswers(answers, { ...answers, ...sanitizePartialAnswers({ "1AJ": "0", "7UF": "0" }) }),
    { "1AJ": "" },
  );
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
  assert.equal(answers["1AJ"], "1000");
  assert.equal(answers["2OP"], false);
  assert.equal(answers["1BJ"], "");
  assert.equal(answers.taxYear, blankAnswers().taxYear);
  assert.equal(answers.familyStatus, "M");
  assert.equal(answers["8HV"], "");
  assert.equal("unknown" in answers, false);
  assert.deepEqual(sanitizePartialAnswers(["1AJ"]), {});
  assert.deepEqual(sanitizePartialAnswers({ __proto__: { "1AJ": "1" }, "1AK": "2" }), {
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
  assert.equal(answers.familyStatus, "V");
  assert.equal(answers.otherIncome, "1200");
  assert.equal(answers.otherReductions, "10");
  assert.equal(answers.otherCredits, "20");
  assert.equal(answers.notTaxable2025, true);
});
