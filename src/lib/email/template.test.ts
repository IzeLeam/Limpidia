import assert from "node:assert/strict";

import { test } from "vitest";

import { type Email, type Site, renderHtml, renderText, splitLinks } from "./template";

const site: Site = {
  name: "Limpidia",
  url: "https://exemple.fr",
  identity: "Vendeur",
  links: [["Confidentialité", "/confidentialite"]],
};
const piege = `"><img src=x onerror=alert(1)><script>'&`;
const message: Email = {
  preview: piege,
  title: piege,
  reason: piege,
  body: [
    piege,
    { code: piege },
    { button: piege, url: `https://exemple.fr/${piege}` },
    { link: piege, url: `https://exemple.fr/${piege}` },
    { rows: [[piege, piege]], total: [piege, piege] },
  ],
  conditions: [
    { title: piege, texts: [piege, "Voir [la page](/tarifs) et [ici](https://exemple.org/a)."] },
  ],
};

test("aucune valeur ne peut ajouter de balise ou sortir d'un attribut", () => {
  const html = renderHtml(message, site);
  assert.doesNotMatch(html, /<img|<script|"><img/);
  assert.equal(
    html.split("&quot;&gt;&lt;img src=x onerror=alert(1)&gt;&lt;script&gt;&#39;&amp;").length - 1,
    16,
  );
});

test("seules les adresses https, mailto ou du site deviennent des liens", () => {
  assert.deepEqual(splitLinks("a [b](/c)"), [{ text: "a " }, { text: "b", url: "/c" }]);
  assert.deepEqual(splitLinks("[b](javascript:alert)"), [{ text: "[b](javascript:alert)" }]);
  assert.match(renderHtml(message, site), /href="https:\/\/exemple\.fr\/tarifs"/);
});

test("le texte brut dit la même chose que le HTML", () => {
  const text = renderText(message, site);
  assert.match(text, /la page \(https:\/\/exemple\.fr\/tarifs\)/);
  assert.match(text, /Confidentialité : https:\/\/exemple\.fr\/confidentialite/);
});
