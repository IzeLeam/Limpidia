import { memberBoxes } from "@/features/tax-engine/boxes";

// The grids of the form: each row has a label and one box per column.

/** Boxes of the first declarant, the second one, then the first two dependants. */
export const MEMBER_BOXES = [0, 1, 2, 3].map((member) => memberBoxes(member));
export type MemberRow = keyof (typeof MEMBER_BOXES)[number];

/** One box per member of the household. */
export const rowCodes = (row: MemberRow): string[] => MEMBER_BOXES.map((boxes) => boxes[row]);

// Wages and pensions, in the order of the official form
export const WAGE_ROWS: [row: MemberRow, label: string, type?: "checkbox"][] = [
  ["wages", "Salaires, avantages en nature, indemnités journalières"],
  ["householdEmployers", "Salariés des particuliers employeurs"],
  [
    "childminders",
    "Abattement forfaitaire des assistants maternels ou familiaux et des journalistes",
  ],
  ["overtime", "Heures supplémentaires et jours de RTT exonérés"],
  ["tips", "Pourboires exonérés"],
  ["valueSharingBonus", "Prime de partage de la valeur exonérée"],
  ["increasedBonusCap", "Seuil d'exonération de la prime majoré", "checkbox"],
  ["authorRights", "Droits d'auteur, fonctionnaires chercheurs"],
  ["unemployment", "Allocations chômage, préretraite et autres revenus imposables"],
  ["actualExpenses", "Frais réels"],
  [
    "foreignWagesWithCredit",
    "Salaires de source étrangère avec crédit d'impôt égal à l'impôt français",
  ],
  ["foreignWages", "Autres salaires imposables de source étrangère"],
];
export const PENSION_ROWS: [row: MemberRow, label: string][] = [
  ["pensions", "Pensions de retraite et rentes"],
  ["lumpSumPensions", "Pensions de retraite en capital taxables à 7,5 %"],
  ["retirementPlan", "Pensions en capital des plans d'épargne retraite"],
  ["disability", "Pensions d'invalidité"],
  ["alimony", "Pensions alimentaires perçues"],
  [
    "foreignPensionsWithCredit",
    "Pensions de source étrangère avec crédit d'impôt égal à l'impôt français",
  ],
  ["foreignPensions", "Autres pensions imposables de source étrangère"],
];

/** Columns: first declarant, second declarant, dependant. */
export const RETIREMENT_ROWS: [label: string, codes: string[]][] = [
  ["Cotisations PERP, Préfon, Corem, CGOS et assimilés", ["6RS", "6RT", "6RU"]],
  ["Cotisations aux plans d'épargne retraite (PER)", ["6NS", "6NT", "6NU"]],
  ["Plafond de déduction indiqué sur l'avis d'imposition", ["6PS", "6PT", "6PU"]],
  ["Cotisations aux PER déduites de vos bénéfices professionnels", ["6OS", "6OT", "6OU"]],
  ["Autres cotisations déjà déduites de vos bénéfices ou de votre salaire", ["6QS", "6QT", "6QU"]],
];

/** Tax and social levies already paid or refunded. Columns: first declarant, second declarant. */
export const PAYMENT_ROWS: [label: string, codes: [string, string]][] = [
  ["Impôt retenu sur les salaires et pensions", ["8HV", "8IV"]],
  ["Acomptes d'impôt sur le revenu payés", ["8HW", "8IW"]],
  ["Acomptes de prélèvements sociaux payés", ["8HX", "8IX"]],
  ["Impôt sur le revenu déjà rendu", ["8HY", "8IY"]],
  ["Prélèvements sociaux déjà rendus", ["8HZ", "8IZ"]],
];

/** One birth year per dependant declared in the count box. The return asks for them, the calculation ignores them. */
export const DEPENDANT_BIRTH_YEARS: [countCode: string, label: string, codes: string[]][] = [
  ["0CF", "Années de naissance des enfants à charge", ["0F0", "0F1", "0F2", "0F3", "0F4", "0F5"]],
  [
    "0CG",
    "Années de naissance des enfants titulaires de la carte d'invalidité",
    ["0G0", "0G1", "0G2"],
  ],
  [
    "0CH",
    "Années de naissance des enfants en résidence alternée",
    ["0H1", "0H2", "0H3", "0H4", "0H5", "0H6"],
  ],
  [
    "0CI",
    "Années de naissance des enfants en résidence alternée titulaires de la carte d'invalidité",
    ["0I1", "0I2", "0I3"],
  ],
  ["0CR", "Années de naissance des personnes invalides", ["0R0", "0R1", "0R2"]],
];
