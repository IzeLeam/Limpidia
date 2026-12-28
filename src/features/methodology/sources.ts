type Source = {
  url: string;
  name: string;
  /** What follows the name in the list, punctuation included. */
  details: string;
  /** The list it belongs to. */
  kind: "text" | "tool";
};

/** Official texts and tools behind the calculation. Each entry shows up at the end of the page, in this order. */
export const SOURCES = {
  financeAct2027: {
    url: "https://www.assemblee-nationale.fr/dyn/17/textes/l17t0413_texte-adopte-provisoire.pdf",
    name: "Loi de finances pour 2027",
    details:
      ", texte n° 413 adopté le 18 décembre 2026, Assemblée nationale. Articles 2 (barème et plafonds), 3 (scolarité) et 7 (retraites)",
    kind: "text",
  },
  financeAct2026: {
    url: "https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000053508326", // art. 28
    name: "Loi de finances pour 2026",
    details: ", n° 2026-103 du 19 février 2026, article 28 (dons à 75 %)",
    kind: "text",
  },
  socialSecurityAct2026: {
    url: "https://www.legifrance.gouv.fr/jorf/article_jo/JORFARTI000053226452", // art. 12
    name: "Loi de financement de la Sécurité sociale pour 2026",
    details: ", n° 2025-1403 du 30 décembre 2025, article 12 (CSG sur les placements)",
    kind: "text",
  },
  taxCode: {
    url: "https://www.legifrance.gouv.fr/codes/id/LEGITEXT000006069577",
    name: "Code général des impôts",
    details: " (CGI), Légifrance",
    kind: "text",
  },
  socialSecurityCode: {
    url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051218166", // art. L136-6
    name: "Code de la sécurité sociale",
    details: ", article L136-6 (CSG sur les revenus du patrimoine)",
    kind: "text",
  },
  taxBulletin: {
    url: "https://bofip.impots.gouv.fr/",
    name: "Bulletin officiel des finances publiques",
    details: " (BOFiP), commentaires de chaque règle",
    kind: "tool",
  },
  brochure: {
    url: "https://www.impots.gouv.fr/actualite/publication-de-la-brochure-pratique-impot-sur-le-revenu-2026",
    name: "Brochure pratique de l’impôt sur le revenu 2026",
    details: ", Direction générale des finances publiques",
    kind: "tool",
  },
  officialProgram: {
    url: "https://gitlab.adullact.net/dgfip/impots-nationaux-revenu-patrimoine-particuliers/calculette-ir",
    name: "Programme de calcul de l’impôt",
    details: ", version des revenus 2025",
    kind: "tool",
  },
  officialSimulator: {
    url: "https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/index.htm",
    name: "Simulateur officiel",
    details: ", impots.gouv.fr",
    kind: "tool",
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export const listSources = (kind: Source["kind"]): Source[] =>
  Object.values(SOURCES).filter((source) => source.kind === kind);
