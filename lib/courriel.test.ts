import assert from "node:assert/strict";
import { test } from "node:test";
import { type Courriel, type Site, enHtml, enTexte, morceaux } from "./courriel.ts";

const site: Site = { nom: "Limpidia", url: "https://exemple.fr", identite: "Vendeur", liens: [["Confidentialité", "/confidentialite"]] };
const piege = `"><img src=x onerror=alert(1)><script>'&`;
const message: Courriel = {
  apercu: piege, titre: piege, raison: piege,
  corps: [piege, { code: piege }, { bouton: piege, url: `https://exemple.fr/${piege}` }, { lien: piege, url: `https://exemple.fr/${piege}` }, { lignes: [[piege, piege]], total: [piege, piege] }],
  conditions: [{ titre: piege, textes: [piege, "Voir [la page](/tarifs) et [ici](https://exemple.org/a)."] }],
};

test("aucune valeur ne peut ajouter de balise ou sortir d'un attribut", () => {
  const html = enHtml(message, site);
  assert.doesNotMatch(html, /<img|<script|"><img/);
  assert.equal(html.split("&quot;&gt;&lt;img src=x onerror=alert(1)&gt;&lt;script&gt;&#39;&amp;").length - 1, 16);
});

test("seules les adresses https, mailto ou du site deviennent des liens", () => {
  assert.deepEqual(morceaux("a [b](/c)"), [{ texte: "a " }, { texte: "b", url: "/c" }]);
  assert.deepEqual(morceaux("[b](javascript:alert)"), [{ texte: "[b](javascript:alert)" }]);
  assert.match(enHtml(message, site), /href="https:\/\/exemple\.fr\/tarifs"/);
});

test("le texte brut dit la même chose que le HTML", () => {
  const texte = enTexte(message, site);
  assert.match(texte, /la page \(https:\/\/exemple\.fr\/tarifs\)/);
  assert.match(texte, /Confidentialité : https:\/\/exemple\.fr\/confidentialite/);
});
