import { expect, test } from "vitest";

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
