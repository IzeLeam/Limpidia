import { test, expect } from "vitest";

import { splitLinks } from "@/lib/split-links";

import { type Email, type Site, renderHtml, renderText } from "./template";

const site: Site = {
  name: "Limpidia",
  url: "https://exemple.fr",
  identity: "Vendeur",
  links: [["Confidentialité", "/confidentialite"]],
};
const injection = `"><img src=x onerror=alert(1)><script>'&`;
const message: Email = {
  preview: injection,
  title: injection,
  reason: injection,
  body: [
    injection,
    { code: injection },
    { button: injection, url: `https://exemple.fr/${injection}` },
    { link: injection, url: `https://exemple.fr/${injection}` },
    { rows: [[injection, injection]], total: [injection, injection] },
  ],
  conditions: [
    {
      title: injection,
      texts: [injection, "Voir [la page](/tarifs) et [ici](https://exemple.org/a)."],
    },
  ],
};

test("no value can add a tag or escape from an attribute", () => {
  const html = renderHtml(message, site);
  expect(html).not.toMatch(/<img|<script|"><img/);
  expect(
    html.split("&quot;&gt;&lt;img src=x onerror=alert(1)&gt;&lt;script&gt;&#39;&amp;").length - 1,
  ).toBe(16);
});

test("only https, mailto and on-site addresses become links", () => {
  expect(splitLinks("a [b](/c)")).toStrictEqual([{ text: "a " }, { text: "b", url: "/c" }]);
  expect(splitLinks("[b](javascript:alert)")).toStrictEqual([{ text: "[b](javascript:alert)" }]);
  expect(renderHtml(message, site)).toMatch(/href="https:\/\/exemple\.fr\/tarifs"/);
});

test("the plain text says the same as the HTML", () => {
  const text = renderText(message, site);
  expect(text).toMatch(/la page \(https:\/\/exemple\.fr\/tarifs\)/);
  expect(text).toMatch(/Confidentialité : https:\/\/exemple\.fr\/confidentialite/);
});
