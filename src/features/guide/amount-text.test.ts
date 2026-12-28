import { test, expect } from "vitest";

import { caretPosition, groupDigits, stripAmount } from "./amount-text";

const grouped = (text: string) => text.replaceAll(" ", "\u202f");

test("keeps only what makes an amount", () => {
  expect(stripAmount(grouped("1 234,50 €"))).toBe("1234,50");
  expect(stripAmount("abc")).toBe("");
});

test("groups the thousands of the integer part only", () => {
  expect(groupDigits("")).toBe("");
  expect(groupDigits("999")).toBe("999");
  expect(groupDigits("35000")).toBe(grouped("35 000"));
  expect(groupDigits("1234567,8901")).toBe(grouped("1 234 567,8901"));
});

test("the caret keeps its place, counted from the right", () => {
  const amount = grouped("35 000");
  expect(caretPosition(amount, 0)).toBe(6);
  expect(caretPosition(amount, 1)).toBe(5);
  expect(caretPosition(amount, 5)).toBe(0);
  expect(caretPosition("", 0)).toBe(0);
});

test("the caret stops before a group separator", () => {
  expect(caretPosition(grouped("35 000"), 3)).toBe(2);
});
