import { assert, test, expect } from "vitest";

import { blankAnswers } from "./answers";
import { validateAnswers } from "./validation";

test("a blank tax file has no error and no tax", () => {
  const validation = validateAnswers(blankAnswers());
  expect(validation.ok).toBe(true);
  expect(validation.result?.netTax).toBe(0);
});

test("a single wage: same result as the engine, an empty box counts as zero", () => {
  const result = validateAnswers({ ...blankAnswers(), "1AJ": "30 000", "1BJ": "" }).result;
  assert(result);
  expect(result.taxableIncome).toBe(27000);
  expect(result.netTax).toBeGreaterThan(0);
});

test("errors stop the calculation and are attached to their box", () => {
  const validation = validateAnswers({
    ...blankAnswers(),
    "1AJ": "abc",
    "0CF": "1,5",
    "0DA": "1850",
  });
  expect(validation.ok).toBe(false);
  expect(validation.result).toBeNull();
  expect(Object.keys(validation.errors).sort()).toStrictEqual(["0CF", "0DA", "1AJ"]);
});

test("boxes of the second declarant are ignored for a single person", () => {
  const validation = validateAnswers({ ...blankAnswers(), "1BJ": "abc" });
  expect(validation.disabledBoxes.has("1BJ")).toBe(true);
  expect(validation.ok).toBe(true);
});

test("combinations the official site refuses are errors", () => {
  const keys = (x: object) => Object.keys(validateAnswers({ ...blankAnswers(), ...x }).errors);
  expect(keys({ "3VG": "100", "3VH": "50" })).toStrictEqual(["3VH"]);
  expect(keys({ "2TT": "100", "2TX": "50" })).toStrictEqual(["2TU"]);
  expect(keys({ "2UU": "100", "2VV": "50" })).toStrictEqual(["2UU"]);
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
  expect(for2027.disabledBoxes.has("7EC")).toBe(true);
  expect(for2027.result?.pensionAllowance).toBe(4000);
  const for2026 = validateAnswers({ ...answers, taxYear: "2026" });
  expect(for2026.disabledBoxes.has("7EC")).toBe(false);
  expect(for2026.disabledBoxes.has("notTaxable2025")).toBe(true);
});

test("answers the official site refuses get a notice, without stopping the estimate", () => {
  const notices = (x: object) => {
    const validation = validateAnswers({ ...blankAnswers(), ...x });
    expect(validation.result).toBeTruthy();
    return Object.keys(validation.notices);
  };
  expect(notices({ "1AJ": "30000", "7DB": "500", "7DR": "100", "1AK": "4000" })).toStrictEqual([]);
  expect(notices({ "7DR": "100" })).toStrictEqual(["7DR"]);
  expect(notices({ "7WN": "900", "7WO": "800" })).toStrictEqual(["7WN"]);
  expect(notices({ "7WN": "900" })).toStrictEqual(["7WN"]);
  expect(notices({ "1AK": "4000" })).toStrictEqual(["1AK"]);
  expect(notices({ "1AR": "1000" })).toStrictEqual(["1AR"]);
});

test("war widows' extra share: widowed households only", () => {
  const shares = (familyStatus: string) =>
    validateAnswers({ ...blankAnswers(), familyStatus, "0DA": "1940", "0AG": true }).result?.shares;
  expect([shares("V"), shares("C")]).toStrictEqual([1.5, 1]);
});
