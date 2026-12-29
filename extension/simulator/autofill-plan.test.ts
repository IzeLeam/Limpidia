import { expect, test } from "vitest";

import { type PageBox, planAutofill } from "./autofill-plan";

const box = (value = "", other: Partial<PageBox> = {}): PageBox => ({
  value,
  isInitial: !value,
  isHidden: false,
  ...other,
});

test("a page left as it came is filled in without a question", () => {
  const plan = planAutofill(
    [
      ["pre_situation_famille", "M"],
      ["1AJ", "42000"],
    ],
    new Map([
      ["pre_situation_famille", box("C", { isInitial: true })],
      ["1AJ", box()],
      ["BPS", box("0", { isInitial: false, isHidden: true })],
    ]),
  );
  expect(plan).toStrictEqual({
    strayFields: [],
    fields: [
      ["pre_situation_famille", "M"],
      ["1AJ", "42000"],
    ],
    alreadyTypedCount: 0,
    missingBoxes: [],
  });
});

test("amounts already typed are announced, and those the tax file does not have are emptied", () => {
  const page = new Map([
    ["1AJ", box("40000")],
    ["1BJ", box("9000")],
    ["7UF", box("150")],
    ["fwtext", box("Rechercher", { isInitial: false })],
  ]);
  const plan = planAutofill(
    [
      ["1AJ", "42000"],
      ["7UF", "150"],
    ],
    page,
  );
  expect(plan.alreadyTypedCount).toBe(2);
  expect(plan.strayFields).toStrictEqual([["1BJ", ""]]);
});

test("boxes missing from the page are reported once, under the code the member knows", () => {
  const plan = planAutofill(
    [
      ["7WR", "300"],
      ["APS", "4000"],
      ["BPS", "0"],
    ],
    new Map(),
  );
  expect(plan.missingBoxes).toStrictEqual(["7WR", "6PS"]);
  expect(plan.fields).toStrictEqual([]);
});
