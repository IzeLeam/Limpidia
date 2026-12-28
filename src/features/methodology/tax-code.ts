// Articles of the French tax code (CGI) cited by the page. The ids come from the links of the official tax bulletin
// (BOFiP), collected on 26 December 2026: Légifrance refuses automated checks.
const ARTICLE_IDS: Record<string, string> = {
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

/** "158-5" (paragraph 5) leads to article 158, "200-0 A" is an article of its own. */
export function articleUrl(article: string) {
  const id = ARTICLE_IDS[article] ?? ARTICLE_IDS[article.replace(/-\d$/, "")];
  return `https://www.legifrance.gouv.fr/codes/article_lc/${id}`;
}

/** "81, 81 quater et 83" gives the three articles, each after the separator that precedes it. */
export function splitArticles(text: string) {
  // The capturing group keeps the separators: article, separator, article…
  const parts = text.split(/(, | et )/);
  return parts
    .filter((_, index) => index % 2 === 0)
    .map((article, index) => ({ article, separator: parts[index * 2 - 1] ?? "" }));
}
