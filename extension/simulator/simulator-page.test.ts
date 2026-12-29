import { expect, test } from "vitest";

import { simplifiedFormUrl } from "@/config/official-simulator";

import { recognizePage } from "./simulator-page";

test("the two forms are recognized, with their tax year", () => {
  expect(recognizePage(new URL(simplifiedFormUrl("2027")).pathname)).toStrictEqual({
    isSimplified: true,
    taxYear: "2027",
  });
  expect(recognizePage("/calcul_impot/2026/complet/")).toStrictEqual({
    isSimplified: false,
    taxYear: "2026",
  });
});

test("the card stays away from the other pages of the site", () => {
  const otherPages = [
    "/calcul_impot/2027/index.htm",
    "/calcul_impot/2027/aides/frais.htm",
    "/cgi-bin/calc-2027.cgi",
  ];
  expect(otherPages.map(recognizePage)).toStrictEqual([null, null, null]);
});
