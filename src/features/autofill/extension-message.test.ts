import { expect, test } from "vitest";

import { blankAnswers } from "@/features/tax-form/answers";

import { taxFileMessage, toExtensionMessage } from "./extension-message";

test("the extension accepts what the site sends", () => {
  const message = toExtensionMessage({ ...blankAnswers(), "0DA": "1985", "1AJ": "42 000,4" });
  expect(taxFileMessage.parse(message)).toStrictEqual(message);
  expect(message?.fields).toStrictEqual([
    ["pre_situation_famille", "C"],
    ["pre_situation_residence", "M"],
    ["0DA", "1985"],
    ["1AJ", "42000"],
  ]);
});

test("nothing is sent while a box is wrong", () => {
  expect(toExtensionMessage({ ...blankAnswers(), "1AJ": "douze" })).toBeNull();
});
