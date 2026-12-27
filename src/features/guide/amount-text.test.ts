import assert from "node:assert/strict";

import { test } from "vitest";

import { caretPosition, groupDigits, stripAmount } from "./amount-text";

const grouped = (text: string) => text.replaceAll(" ", "\u202f");

test("keeps only what makes an amount", () => {
  assert.equal(stripAmount(grouped("1 234,50 €")), "1234,50");
  assert.equal(stripAmount("abc"), "");
});

test("groups the thousands of the integer part only", () => {
  assert.equal(groupDigits(""), "");
  assert.equal(groupDigits("999"), "999");
  assert.equal(groupDigits("35000"), grouped("35 000"));
  assert.equal(groupDigits("1234567,8901"), grouped("1 234 567,8901"));
});

test("the caret keeps its place, counted from the right", () => {
  const amount = grouped("35 000");
  assert.equal(caretPosition(amount, 0), 6);
  assert.equal(caretPosition(amount, 1), 5);
  assert.equal(caretPosition(amount, 5), 0);
  assert.equal(caretPosition("", 0), 0);
});

test("the caret stops before a group separator", () => {
  assert.equal(caretPosition(grouped("35 000"), 3), 2);
});
