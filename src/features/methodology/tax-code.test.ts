import { test, expect } from "vitest";

import { articleUrl, splitArticles } from "./tax-code";

test("a list of articles is split, separators kept", () => {
  expect(splitArticles("81, 81 quater et 83")).toStrictEqual([
    { article: "81", separator: "" },
    { article: "81 quater", separator: ", " },
    { article: "83", separator: " et " },
  ]);
});

test("a paragraph leads to its article, a compound number is an article", () => {
  expect(articleUrl("158-5")).toBe(articleUrl("158"));
  expect(articleUrl("200-0 A")).not.toBe(articleUrl("200"));
  expect(articleUrl("200-0 A")).toMatch(/\/LEGIARTI\d+$/);
});
