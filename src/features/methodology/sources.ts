// Liens vers les textes cités par la page. Les identifiants d'articles viennent des liens du Bulletin officiel (BOFiP),
// relevés le 26 décembre 2026 : Légifrance refuse les contrôles automatiques.
export const SOURCES = {
  law: "https://www.assemblee-nationale.fr/dyn/17/textes/l17t0413_texte-adopte-provisoire.pdf",
  law2026: "https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000053508326", // art. 28
  secu2026: "https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000053226452", // art. 12
  cgi: "https://www.legifrance.gouv.fr/codes/id/LEGITEXT000006069577",
  css: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051218166", // art. L136-6
  brochure:
    "https://www.impots.gouv.fr/actualite/publication-de-la-brochure-pratique-impot-sur-le-revenu-2026",
  code: "https://gitlab.adullact.net/dgfip/impots-nationaux-revenu-patrimoine-particuliers/calculette-ir",
  simulator: "https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/index.htm",
  bofip: "https://bofip.impots.gouv.fr/",
};

// Code général des impôts
export const ARTICLES: Record<string, string> = {
  "32": "LEGIARTI000048847610",
  "81": "LEGIARTI000054374080",
  "81 quater": "LEGIARTI000046195916",
  "83": "LEGIARTI000054373766",
  "125-0 A": "LEGIARTI000044989424",
  "156": "LEGIARTI000054373682",
  "157 bis": "LEGIARTI000051765211",
  "158": "LEGIARTI000054373673",
  "163 quatervicies": "LEGIARTI000053542827",
  "163-0 A": "LEGIARTI000044978385",
  "194": "LEGIARTI000033817781",
  "195": "LEGIARTI000046860994",
  "196 B": "LEGIARTI000053542632",
  "197": "LEGIARTI000053542636",
  "197 C": "LEGIARTI000023371338",
  "199 octodecies": "LEGIARTI000042907654",
  "199 quater C": "LEGIARTI000030949107",
  "199 quindecies": "LEGIARTI000025069593",
  "199 septies": "LEGIARTI000048806424",
  "199 sexdecies": "LEGIARTI000054251333",
  "199 tricies": "LEGIARTI000051202349",
  "200": "LEGIARTI000053543932",
  "200 A": "LEGIARTI000053546896",
  "200 quater B": "LEGIARTI000046861318",
  "200-0 A": "LEGIARTI000053543258",
  "204 H": "LEGIARTI000053542654",
  "223 sexies": "LEGIARTI000036427364",
  "224": "LEGIARTI000053561826",
  "1417": "LEGIARTI000054373249",
  "1657": "LEGIARTI000051219510",
};
