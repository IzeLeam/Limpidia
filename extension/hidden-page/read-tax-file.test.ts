import { expect, test } from "vitest";

import { isReadingPage } from "./read-tax-file";

test("only the hidden page of Limpidia may deliver a tax file", () => {
  const url = "https://impots.lucaprc.fr/extension/lecture";
  expect(isReadingPage({ url })).toBe(true);
  expect(isReadingPage({ url, tab: { id: 1 } as chrome.tabs.Tab })).toBe(false);
  for (const other of [
    "https://impots.lucaprc.fr/dossier",
    "https://impots.lucaprc.fr.example.com/extension/lecture",
    "https://example.com/extension/lecture",
  ])
    expect(isReadingPage({ url: other }), other).toBe(false);
});
