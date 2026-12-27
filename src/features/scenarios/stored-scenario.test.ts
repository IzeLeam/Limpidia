import { expect, test } from "vitest";

import { sanitizeAnswers } from "@/features/tax-form/model";

import { readStoredScenario } from "./stored-scenario";

test("reads a comparison saved with the former keys", () => {
  const former = {
    nom: "Mariage",
    modifications: { situation: "M", autresRevenus: "1200", "1BJ": "20000" },
  };
  const current = {
    name: "Mariage",
    changes: { familyStatus: "M", otherIncome: "1200", "1BJ": "20000" },
  };
  expect(readStoredScenario(former)).toEqual(current);
  expect(readStoredScenario(current)).toEqual(current);
});

test("reads a tax file saved with the former keys", () => {
  const former = {
    annee: "2026",
    situation: "V",
    autresReductions: "10",
    autresCredits: "20",
    nonImposable2025: true,
  };
  expect(sanitizeAnswers(former)).toMatchObject({
    familyStatus: "V",
    otherReductions: "10",
    otherCredits: "20",
    notTaxable2025: true,
  });
});
