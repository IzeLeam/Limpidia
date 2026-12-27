import assert from "node:assert/strict";

import { test } from "vitest";

import { blankAnswers } from "./answers";
import { validateAnswers } from "./validation";

test("a blank tax file has no error and no tax", () => {
  const validation = validateAnswers(blankAnswers());
  assert.equal(validation.ok, true);
  assert.equal(validation.result?.netTax, 0);
});

test("a single wage: same result as the engine, an empty box counts as zero", () => {
  const result = validateAnswers({ ...blankAnswers(), "1AJ": "30 000", "1BJ": "" }).result;
  assert.ok(result);
  assert.equal(result.taxableIncome, 27000);
  assert.ok(result.netTax > 0);
});

test("errors stop the calculation and are attached to their box", () => {
  const validation = validateAnswers({
    ...blankAnswers(),
    "1AJ": "abc",
    "0CF": "1,5",
    "0DA": "1850",
  });
  assert.equal(validation.ok, false);
  assert.equal(validation.result, null);
  assert.deepEqual(Object.keys(validation.errors).sort(), ["0CF", "0DA", "1AJ"]);
});

test("boxes of the second declarant are ignored for a single person", () => {
  const validation = validateAnswers({ ...blankAnswers(), "1BJ": "abc" });
  assert.equal(validation.disabledBoxes.has("1BJ"), true);
  assert.equal(validation.ok, true);
});

test("combinations the official site refuses are errors", () => {
  const keys = (x: object) => Object.keys(validateAnswers({ ...blankAnswers(), ...x }).errors);
  assert.deepEqual(keys({ "3VG": "100", "3VH": "50" }), ["3VH"]);
  assert.deepEqual(keys({ "2TT": "100", "2TX": "50" }), ["2TU"]);
  assert.deepEqual(keys({ "2UU": "100", "2VV": "50" }), ["2UU"]);
});

test("2027: no schooling reduction, and the exception for pensioners covers 2026 income only", () => {
  const answers = {
    ...blankAnswers(),
    "0CF": "1",
    "7EC": "1",
    "1AS": "40000",
    notTaxable2025: true,
  };
  const for2027 = validateAnswers({ ...answers, taxYear: "2027" });
  assert.equal(for2027.disabledBoxes.has("7EC"), true);
  assert.equal(for2027.result?.pensionAllowance, 4000);
  const for2026 = validateAnswers({ ...answers, taxYear: "2026" });
  assert.equal(for2026.disabledBoxes.has("7EC"), false);
  assert.equal(for2026.disabledBoxes.has("notTaxable2025"), true);
});

test("answers the official site refuses get a notice, without stopping the estimate", () => {
  const notices = (x: object) => {
    const validation = validateAnswers({ ...blankAnswers(), ...x });
    assert.ok(validation.result);
    return Object.keys(validation.notices);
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
