// Modèle du formulaire : liste des cases, valeurs par défaut, validation et textes qui dépendent du millésime.
// Partagé par le navigateur (saisie, calcul instantané) et le serveur (nettoyage avant enregistrement).
import {
  memberBoxes,
  ANNUITY_BOXES,
  ANNUITY_CREDIT_BOXES,
  computeTax,
} from "@/features/tax-engine/engine";
import { TAX_PARAMETERS } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

export type AnswerValue = string | boolean;
export type Answers = Record<string, AnswerValue>;
type TaxParameters = (typeof TAX_PARAMETERS)[keyof typeof TAX_PARAMETERS];

export const TAX_YEARS = Object.keys(TAX_PARAMETERS).sort().reverse();
export const getTaxParameters = (taxYear: string): TaxParameters =>
  (TAX_PARAMETERS as Record<string, TaxParameters>)[taxYear];

export const INVESTMENT_LOSS_BOXES = ["2AA", "2AL", "2AM", "2AN", "2AQ", "2AR"]; // du plus ancien au plus récent
export const SCHOOLING_BOXES = ["7EA", "7EB", "7EC", "7ED", "7EF", "7EG"];
export const INTEGER_BOXES = [
  "0CF",
  "0CG",
  "0CH",
  "0CI",
  "0CR",
  "0DJ",
  "0DN",
  "7DL",
  ...SCHOOLING_BOXES,
];
// Années de naissance des personnes à charge : la case qui en donne le nombre, son libellé et une case par personne.
// Sans effet sur le calcul, demandées par la déclaration.
const codeRange = (lettre: string, premier: number, n: number) =>
  Array.from({ length: n }, (_, i) => `0${lettre}${premier + i}`);
export const DEPENDANT_BIRTH_YEARS: [formatNumber: string, label: string, codes: string[]][] = [
  ["0CF", "Années de naissance des enfants à charge", codeRange("F", 0, 6)],
  [
    "0CG",
    "Années de naissance des enfants titulaires de la carte d'invalidité",
    codeRange("G", 0, 3),
  ],
  ["0CH", "Années de naissance des enfants en résidence alternée", codeRange("H", 1, 6)],
  [
    "0CI",
    "Années de naissance des enfants en résidence alternée titulaires de la carte d'invalidité",
    codeRange("I", 1, 3),
  ],
  ["0CR", "Années de naissance des personnes invalides", codeRange("R", 0, 3)],
];
export const BIRTH_YEAR_BOXES = [
  "0DA",
  "0DB",
  ...DEPENDANT_BIRTH_YEARS.flatMap(([, , codes]) => codes),
]; // facultatives : vide = non renseignée
export const CHILDCARE_BOXES = ["7GA", "7GB", "7GC"];
export const SHARED_CHILDCARE_BOXES = ["7GE", "7GF", "7GG"];
export const DONATION_CARRY_BOXES = ["7XS", "7XT", "7XU", "7XW", "7XY"];
export const UNION_DUES_BOXES = ["7AC", "7AE", "7AG"];
export const OLD_LEASE_BOXES = ["7BK", "7BL", "7BM", "7BN", "7BO"];
export const NEW_LEASE_BOXES = ["7AK", "7AL", "7AM", "7AN", "7AO"]; // conventions enregistrées à partir du 1.1.2026
export { ANNUITY_BOXES, ANNUITY_CREDIT_BOXES };

// Lignes des grilles salaires et pensions, dans l'ordre du formulaire officiel ; clés de casesMembre().
export const WAGE_ROWS: [string, string, "case"?][] = [
  ["wages", "Salaires, avantages en nature, indemnités journalières"],
  ["householdEmployers", "Salariés des particuliers employeurs"],
  [
    "childminders",
    "Abattement forfaitaire des assistants maternels ou familiaux et des journalistes",
  ],
  ["overtime", "Heures supplémentaires et jours de RTT exonérés"],
  ["tips", "Pourboires exonérés"],
  ["valueSharingBonus", "Prime de partage de la valeur exonérée"],
  ["increasedBonusCap", "Seuil d'exonération de la prime majoré", "case"],
  ["authorRights", "Droits d'auteur, fonctionnaires chercheurs"],
  ["unemployment", "Allocations chômage, préretraite et autres revenus imposables"],
  ["actualExpenses", "Frais réels"],
  [
    "foreignWagesWithCredit",
    "Salaires de source étrangère avec crédit d'impôt égal à l'impôt français",
  ],
  ["foreignWages", "Autres salaires imposables de source étrangère"],
];
export const PENSION_ROWS: [string, string][] = [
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
export const RETIREMENT_ROWS: [string, string[]][] = [
  ["Cotisations PERP, Préfon, Corem, CGOS et assimilés", ["6RS", "6RT", "6RU"]],
  ["Cotisations aux plans d'épargne retraite (PER)", ["6NS", "6NT", "6NU"]],
  ["Plafond de déduction indiqué sur l'avis d'imposition", ["6PS", "6PT", "6PU"]],
  ["Cotisations aux PER déduites de vos bénéfices professionnels", ["6OS", "6OT", "6OU"]],
  ["Autres cotisations déjà déduites de vos bénéfices ou de votre salaire", ["6QS", "6QT", "6QU"]],
];
// Impôt et prélèvements sociaux déjà payés ou rendus, par déclarant
export const PAYMENT_ROWS: [string, string[]][] = [
  ["Impôt retenu sur les salaires et pensions", ["8HV", "8IV"]],
  ["Acomptes d'impôt sur le revenu payés", ["8HW", "8IW"]],
  ["Acomptes de prélèvements sociaux payés", ["8HX", "8IX"]],
  ["Impôt sur le revenu déjà rendu", ["8HY", "8IY"]],
  ["Prélèvements sociaux déjà rendus", ["8HZ", "8IZ"]],
];
export const LOAN_LOSS_BOXES = ["2TU", "2TV", "2TW", "2TX", "2TY"]; // de N-4 à N
export const LIFE_INSURANCE_LOSS_BOXES = ["2VQ", "2VR", "2VS", "2VT", "2VU"]; // de N-5 à N-1
export const PENSION_END_BOXES = ["1HK", "1HL", "1HP", "1HQ"];

export const MEMBERS: Record<string, string>[] = [0, 1, 2, 3].map(memberBoxes);
export const rowCodes = (vaultKey: string) => MEMBERS.map((m) => m[vaultKey]);
const GRID_CODES = [...WAGE_ROWS, ...PENSION_ROWS]
  .filter(([, , type]) => !type)
  .flatMap(([vaultKey]) => rowCodes(vaultKey));
export const AMOUNT_BOXES = [
  ...GRID_CODES,
  ...ANNUITY_BOXES,
  ...ANNUITY_CREDIT_BOXES,
  "otherIncome",
  "2DC",
  "2FU",
  "2TR",
  "2TS",
  "2GO",
  "2TT",
  "2TQ",
  "2TZ",
  "2DH",
  "2CH",
  "2VV",
  "2WW",
  "2XX",
  "2YY",
  "2ZZ",
  "2VM",
  "2VN",
  "2VO",
  "2VP",
  "3VG",
  "2CK",
  "2CA",
  ...INVESTMENT_LOSS_BOXES,
  "2AB",
  "2DM",
  "2UU",
  ...LOAN_LOSS_BOXES,
  "2CG",
  "2BH",
  "2DF",
  "2DG",
  "2DI",
  ...LIFE_INSURANCE_LOSS_BOXES,
  "3VH",
  "6DE",
  "6GI",
  "6GJ",
  "6EL",
  "6EM",
  "6GP",
  "6GU",
  "6DG",
  "6DD",
  ...RETIREMENT_ROWS.flatMap(([, codes]) => codes),
  "4BE",
  "4BK",
  "4EB",
  "4BA",
  "4BL",
  "4EA",
  "4BB",
  "4BC",
  "4BD",
  "0XX",
  "8TI",
  "7UD",
  "7VA",
  "7UQ",
  "7UF",
  "7VC",
  "7UH",
  ...DONATION_CARRY_BOXES,
  ...UNION_DUES_BOXES,
  "7DB",
  "7DR",
  "7CD",
  "7CE",
  ...CHILDCARE_BOXES,
  ...SHARED_CHILDCARE_BOXES,
  "7GZ",
  "7WN",
  "7WO",
  "7WM",
  "7WP",
  ...OLD_LEASE_BOXES,
  ...NEW_LEASE_BOXES,
  "7WL",
  "7WR",
  "otherReductions",
  "otherCredits",
  "8UT",
  "8TF",
  "8TK",
  "8EA",
  ...PAYMENT_ROWS.flatMap(([, codes]) => codes),
];
export const NUMERIC_BOXES = [...INTEGER_BOXES, ...AMOUNT_BOXES];
export const CHECKBOXES = [
  "0BT",
  "0AL",
  "0AN",
  "0AP",
  "0AF",
  "0AW",
  "0AS",
  "0AG",
  ...rowCodes("increasedBonusCap"),
  "notTaxable2025",
  ...PENSION_END_BOXES,
  "2OP",
  "4BN",
  "6QR",
  "6QW",
  "7DQ",
  "7DG",
];
const COUPLE_ONLY_BOXES = [
  "0AF",
  "0AS",
  "0DB",
  "1HL",
  "6RT",
  "6NT",
  "6PT",
  "6OT",
  "6QT",
  "6QR",
  "7AE",
  ...PAYMENT_ROWS.map(([, codes]) => codes[1]),
];
const SINGLE_ONLY_BOXES = ["0BT", "0AL", "0AN", "0AW", "0AG"];
export const FAMILY_STATUSES = {
  M: "Marié(e)s",
  O: "Pacsé(e)s",
  C: "Célibataire ou union libre",
  D: "Divorcé(e) ou séparé(e)",
  V: "Veuf ou veuve",
};
export const RESIDENCES = {
  M: "Métropole",
  I: "Guadeloupe, Martinique ou Réunion",
  G: "Guyane, Mayotte",
};

// "35 000,50" → 35000.5, empty → 0, NaN when invalid
export const parseAmount = (v: unknown) =>
  Number(
    String(v ?? "")
      .replace(/\s/g, "")
      .replace(",", "."),
  );
// An empty box means zero, and zero is always stored empty
export const emptyIfZero = (v: string) => (parseAmount(v) === 0 ? "" : v);

export const blankAnswers = (): Answers => ({
  taxYear: TAX_YEARS[0],
  familyStatus: "C",
  residence: "M",
  ...Object.fromEntries([...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES].map((k) => [k, ""])),
  ...Object.fromEntries(CHECKBOXES.map((k) => [k, false])),
});

// Une valeur reçue du navigateur n'est gardée que si sa case existe et que son type est le bon.
// L'année n'en est pas une : un dossier porte toujours sur la saison en cours.
const MAX_VALUE_LENGTH = 32;
function isAllowedValue(vaultKey: string, v: unknown): v is AnswerValue {
  if (CHECKBOXES.includes(vaultKey)) return typeof v === "boolean";
  if (NUMERIC_BOXES.includes(vaultKey) || BIRTH_YEAR_BOXES.includes(vaultKey))
    return typeof v === "string" && v.length <= MAX_VALUE_LENGTH;
  if (vaultKey === "familyStatus") return typeof v === "string" && v in FAMILY_STATUSES;
  if (vaultKey === "residence") return typeof v === "string" && v in RESIDENCES;
  return false;
}

// Tax files are encrypted in the browser, so no migration can rename their keys: those saved before
// 28 December 2026 are read with these former names, and saved again with the new ones.
const FORMER_KEYS: Record<string, string> = {
  situation: "familyStatus",
  autresRevenus: "otherIncome",
  autresReductions: "otherReductions",
  autresCredits: "otherCredits",
  nonImposable2025: "notTaxable2025",
};

// Cases modifiées seulement (comparaisons) : les clés inconnues ou mal typées sont écartées.
export function sanitizePartialAnswers(input: unknown): Answers {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  return Object.fromEntries(
    Object.entries(input)
      .map(([k, v]) => [FORMER_KEYS[k] ?? k, v] as const)
      .filter(([k, v]) => isAllowedValue(k, v))
      .map(([k, v]) => [k, NUMERIC_BOXES.includes(k) ? emptyIfZero(String(v)) : v]),
  );
}

// Dossier complet : les cases absentes reçoivent leur valeur par défaut.
export const sanitizeAnswers = (input: unknown): Answers => ({
  ...blankAnswers(),
  ...sanitizePartialAnswers(input),
});

// Écarts d'une comparaison par rapport au dossier.
export const changedAnswers = (base: Answers, variant: Answers): Answers =>
  Object.fromEntries(Object.entries(variant).filter(([k, v]) => base[k] !== v));

function countDependants(s: Answers) {
  return ["0CF", "0CH", "0CR", "0DJ", "0DN"].reduce((t, k) => {
    const n = parseAmount(s[k]);
    return t + (Number.isInteger(n) && n > 0 ? n : 0);
  }, 0);
}

// L'administration exige en 8TK le total exact des revenus étrangers avec crédit d'impôt : sans lui, elle refuse le crédit
const totalEtrangers = (s: Answers, disabledBoxes: Set<string>) =>
  [
    ...rowCodes("foreignWagesWithCredit"),
    ...rowCodes("foreignPensionsWithCredit"),
    "4BK",
    "4BL",
  ].reduce((t, k) => t + (disabledBoxes.has(k) ? 0 : Math.round(parseAmount(s[k])) || 0), 0);

export type Validation = ReturnType<typeof validateAnswers>;

// Port de la validation de l'ancienne app : erreurs par case, cases sans objet, textes d'aide du millésime.
export function validateAnswers(s: Answers) {
  const p = getTaxParameters(String(s.taxYear)) ?? getTaxParameters(TAX_YEARS[0]);
  const couple = s.familyStatus === "M" || s.familyStatus === "O";
  const aCharge = countDependants(s);
  const disabledBoxes = new Set([
    ...(s.familyStatus === "V" ? [] : ["0AG"]), // war widows only, refused otherwise
    ...(couple ? SINGLE_ONLY_BOXES : [...Object.values(MEMBERS[1]), ...COUPLE_ONLY_BOXES]),
    // Colonnes des personnes à charge ouvertes selon leur nombre (enfants, alternée, invalides, rattachés)
    ...MEMBERS.slice(2)
      .filter((_, j) => aCharge <= j)
      .flatMap((m) => Object.values(m)),
    ...(aCharge < 1 ? ["6RU", "6NU", "6PU", "6OU", "6QU", "7AG", "1HP"] : []),
    ...(aCharge < 2 ? ["1HQ"] : []),
    ...DEPENDANT_BIRTH_YEARS.flatMap(([formatNumber, , codes]) =>
      codes.slice(Math.max(0, Math.trunc(parseAmount(s[formatNumber]) || 0))),
    ),
    ...(p.incomeYear < 2026 ? NEW_LEASE_BOXES : []),
    ...(p.incomeYear === 2026 ? [] : ["notTaxable2025"]), // exception limitée aux revenus 2026 (LF 2027 art. 7, II)
    ...(p.reductions.schooling.middleSchool ? [] : SCHOOLING_BOXES),
  ]);
  const errors: Record<string, string> = {};
  const report = (k: string, msg: string) => {
    if (msg && !errors[k]) errors[k] = msg;
  };
  const v: Record<string, number> = {};

  for (const k of NUMERIC_BOXES) {
    const ignore = disabledBoxes.has(k);
    const n = parseAmount(s[k]);
    if (!ignore) {
      if (!Number.isFinite(n)) report(k, "Saisissez un nombre.");
      else if (n < 0) report(k, "Le montant doit être positif ou nul.");
      else if (INTEGER_BOXES.includes(k) && !Number.isInteger(n))
        report(k, "Saisissez un nombre entier.");
      else if (k === "4BE" && n > p.rental.microCap)
        report(
          k,
          `Au-delà de ${formatEuros(p.rental.microCap)} de recettes, le régime réel s'applique.`,
        );
    }
    v[k] = ignore ? 0 : n;
  }
  for (const k of BIRTH_YEAR_BOXES) {
    const ignore = disabledBoxes.has(k);
    const n = parseAmount(s[k]);
    v[k] = ignore ? 0 : n;
    if (!ignore && n !== 0 && !(Number.isInteger(n) && n >= 1900 && n <= p.incomeYear))
      report(k, `Année sur 4 chiffres, entre 1900 et ${p.incomeYear}.`);
  }
  const checkboxes = Object.fromEntries(
    CHECKBOXES.map((k) => [k, !disabledBoxes.has(k) && s[k] === true]),
  );

  const count = (k: string) => (Number.isFinite(v[k]) ? v[k] : 0);
  const childCount = count("0CF");
  if (CHILDCARE_BOXES.filter((k) => v[k] > 0).length > childCount)
    report("7GA", "Plus d'enfants gardés que d'enfants à charge (0CF).");
  if (SHARED_CHILDCARE_BOXES.filter((k) => v[k] > 0).length > count("0CH"))
    report("7GE", "Plus d'enfants gardés que d'enfants en résidence alternée (0CH).");
  if (count("7EA") + count("7EC") + count("7EF") > childCount + count("0DJ"))
    report("7EA", "Plus d'enfants scolarisés que d'enfants à charge ou rattachés (0CF, 0DJ).");
  if (count("7EB") + count("7ED") + count("7EG") > count("0CH"))
    report("7EB", "Plus d'enfants scolarisés que d'enfants en résidence alternée (0CH).");
  if (count("4BE") > 0 && count("4BA") + count("4BB") + count("4BC") > 0)
    report("4BE", "Le micro-foncier ne se cumule pas avec le régime réel (4BA à 4BC).");
  if (count("4BK") > count("4BE")) report("4BK", "Ne peut dépasser les recettes brutes (4BE).");
  if (count("4BL") > count("4BA"))
    report("4BL", "Ne peut dépasser les revenus fonciers imposables (4BA).");
  if (count("3VG") > 0 && count("3VH") > 0)
    report("3VH", "Remplissez le gain (3VG) ou la perte (3VH), pas les deux.");
  if (count("2TT") > 0 && ["2TU", "2TV", "2TW", "2TX"].some((k) => count(k) > 0))
    report(
      "2TU",
      "Retirez d'abord ces pertes de vos intérêts (2TT), puis inscrivez ce qu'il en reste.",
    );
  if (count("2UU") > count("2VV") + count("2WW"))
    report("2UU", "Répartissez tout ce montant entre 2VV et 2WW.");
  if (count("0CG") > childCount)
    report("0CG", "Ne peut dépasser le nombre d'enfants à charge (0CF).");
  if (count("0CI") > count("0CH"))
    report("0CI", "Ne peut dépasser le nombre d'enfants en résidence alternée (0CH).");

  // Answers the official site refuses: shown on the box, the estimate goes on
  const notices: Record<string, string> = {};
  const notice = (codes: string[], when: boolean, text: string) => {
    if (when)
      for (const k of codes)
        if (!disabledBoxes.has(k) && (v[k] > 0 || checkboxes[k])) notices[k] ??= text;
  };
  notice(
    ["7DR", "7DL", "7DQ", "7DG"],
    !(count("7DB") > 0),
    "Remplissez aussi vos dépenses (7DB) : sans elles, cette case est refusée.",
  );
  notice(["7DL"], count("7DL") > 9, "Neuf ascendants au plus.");
  notice(
    ["7WN", "7WO"],
    !(count("7WN") > 0 && count("7WO") > 0),
    "Les cases 7WN et 7WO vont ensemble : remplissez les deux.",
  );
  notice(["7WN"], count("7WN") > count("7WO"), "Ne peut dépasser le total décidé (7WO).");
  notice(
    ["7WM"],
    !(count("7WN") > 0) || count("7WM") < count("7WN"),
    "À remplir avec les sommes versées (7WN), et au moins égale à elles.",
  );
  notice(
    ["7WP"],
    count("7WN") + count("7WO") > 0,
    `Ne se cumule pas avec les versements de ${p.incomeYear} (7WN et 7WO).`,
  );
  notice(["7WP"], count("7WP") > 30500, `Au plus ${formatEuros(30500)}.`);
  notice(
    ["6QR"],
    !["6PS", "6PT"].every((k) => count(k) > 0),
    "Remplissez les plafonds des deux déclarants (6PS et 6PT).",
  );
  notice(["4EA"], count("4BE") > 0, "Ne se cumule pas avec le micro-foncier (4BE).");
  notice(
    ["4EB"],
    count("4BA") + count("4BB") + count("4BC") > 0,
    "Ne se cumule pas avec le régime réel (4BA à 4BC).",
  );
  notice(
    ANNUITY_CREDIT_BOXES,
    true,
    "Le simulateur officiel ne calcule pas ces rentes : notre montant reste à vérifier.",
  );
  for (const m of MEMBERS) {
    const wages = [
      "wages",
      "householdEmployers",
      "authorRights",
      "unemployment",
      "foreignWagesWithCredit",
      "foreignWages",
    ].map((k) => count(m[k]));
    notice(
      [m.actualExpenses],
      wages.every((x) => x === 0),
      "Remplissez aussi les salaires correspondants.",
    );
  }

  const sansPlafond = [
    ["6RS", "6NS", "6PS"],
    ["6RT", "6NT", "6PT"],
    ["6RU", "6NU", "6PU"],
  ].some(
    ([a, b, plaf]) =>
      !checkboxes["6QW"] && !disabledBoxes.has(plaf) && v[a] + v[b] > 0 && !(v[plaf] > 0),
  );
  const etrangers = totalEtrangers(s, disabledBoxes);
  // Revenus de placement et part déclarée comme déjà soumise aux prélèvements sociaux
  const preleves = count("2BH") + count("2CG") + count("2DF") + count("2DG");
  const chambord = "chambord" in p.donations75;
  const texts = {
    // code M : la case T ne joue que pour une personne seule non veuve ayant une personne à charge
    "0BT":
      checkboxes["0BT"] &&
      (s.familyStatus === "V" || childCount + count("0CH") + count("0CR") + count("0DJ") < 1)
        ? "Sans effet : il faut au moins une personne à charge, hors veuvage."
        : "",
    retirementPlan: sansPlafond
      ? "Sans plafond saisi, les cotisations ne sont pas déduites : reportez celui de votre dernier avis d'impôt."
      : "",
    "8TK":
      etrangers === 0 || count("8TK") === etrangers
        ? ""
        : count("8TK") > 0
          ? `Vos revenus étrangers avec crédit d'impôt font ${formatEuros(etrangers)} : si le total diffère ici, l'administration peut refuser le crédit.`
          : `Laissez vide : nous reporterons ${formatEuros(etrangers)}, le total de vos revenus étrangers avec crédit d'impôt.`,
    preleves:
      preleves > 0
        ? ""
        : "Aucune de ces cases n'est remplie : nous supposons que votre banque a déjà tout prélevé.",
    "l-7UQ": chambord
      ? "Dons pour la restauration du château de Chambord"
      : `Dons aux organismes d'aide aux personnes versés du 14.10 au 31.12.${p.incomeYear}`,
    schooling: p.reductions.schooling.middleSchool
      ? ""
      : "Réduction supprimée par la loi de finances pour 2027, dès les revenus 2026.",
    "l-7WN": `Sommes versées en ${p.incomeYear}`,
    "l-7WP": `Report des sommes décidées en ${p.incomeYear - 1}`,
    taxYear:
      "provisional" in p && p.provisional
        ? "Paramètres de la loi de finances adoptée le 18 décembre 2026, à confirmer après sa promulgation."
        : "",
  };
  const ok = Object.keys(errors).length === 0;
  const pourCalcul = { ...v, ...checkboxes, familyStatus: s.familyStatus, residence: s.residence };
  return {
    p,
    disabledBoxes,
    errors,
    notices,
    texts,
    ok,
    investmentLossHeaders: INVESTMENT_LOSS_BOXES.map((_, i) => String(p.incomeYear - 6 + i)),
    loanLossHeaders: LOAN_LOSS_BOXES.map((_, i) => String(p.incomeYear - 4 + i)),
    lifeInsuranceLossHeaders: LIFE_INSURANCE_LOSS_BOXES.map((_, i) => String(p.incomeYear - 5 + i)),
    donationCarryHeaders: DONATION_CARRY_BOXES.map((_, i) => String(p.incomeYear - 5 + i)),
    result: ok ? computeTax(pourCalcul, String(s.taxYear)) : null,
  };
}

export type TaxResult = NonNullable<Validation["result"]>;

// Cases à reporter sur la déclaration en ligne, rubrique par rubrique : celles qui sont remplies et ont un objet,
// montants arrondis à l'euro comme le demande le site officiel.
const HEADINGS: [(code: string) => boolean, string][] = [
  [(c) => c === "0XX", "Revenus exceptionnels"],
  [(c) => c[0] === "0", "État civil et personnes à charge"],
  [(c) => c[0] === "1", "Traitements, salaires, pensions et rentes"],
  [(c) => c[0] === "2", "Revenus des valeurs et capitaux mobiliers"],
  [(c) => c[0] === "3", "Plus-values"],
  [(c) => c[0] === "4", "Revenus fonciers"],
  [(c) => c[0] === "6", "Charges déductibles"],
  [(c) => c[0] === "7", "Réductions et crédits d'impôt"],
  [(c) => c[0] === "8", "Divers"],
];
const HEADING_ORDER = [
  "État civil et personnes à charge",
  "Traitements, salaires, pensions et rentes",
  "Revenus des valeurs et capitaux mobiliers",
  "Plus-values",
  "Revenus fonciers",
  "Revenus exceptionnels",
  "Charges déductibles",
  "Réductions et crédits d'impôt",
  "Divers",
];

export type DeclarationLine = { code: string; value: string; heading: string };

export function declarationLines(answers: Answers, disabledBoxes: Set<string>): DeclarationLine[] {
  const s =
    parseAmount(answers["8TK"]) > 0
      ? answers
      : { ...answers, "8TK": String(totalEtrangers(answers, disabledBoxes)) };
  return [...NUMERIC_BOXES, ...BIRTH_YEAR_BOXES, ...CHECKBOXES]
    .filter((k) => /^\d[A-Z0-9]{2}$/.test(k) && !disabledBoxes.has(k))
    .map((code) => ({
      code,
      value: s[code] === true ? "cochée" : String(Math.round(parseAmount(s[code])) || ""),
      heading: HEADINGS.find(([t]) => t(code))?.[1] ?? "Divers",
    }))
    .filter((l) => l.value)
    .sort((a, b) => HEADING_ORDER.indexOf(a.heading) - HEADING_ORDER.indexOf(b.heading));
}

// Le dossier sous la forme attendue par le simulateur officiel, modèle simplifié ou complet (mêmes noms de cases).
export const officialFields = (s: Answers, disabledBoxes: Set<string>): [string, string][] => [
  ["pre_situation_famille", String(s.familyStatus)],
  ["pre_situation_residence", String(s.residence)],
  // Plafonds d'épargne retraite : le site nomme APS la case affichée 6PS, et refuse la saisie sans BPS, CPS et DPS (années antérieures)
  ...declarationLines(s, disabledBoxes).flatMap(({ code, value }): [string, string][] =>
    /^6P[STU]$/.test(code)
      ? [..."ABCD"].map((x): [string, string] => [x + code.slice(1), x === "A" ? value : "0"])
      : [[code, value === "cochée" ? "1" : value]],
  ),
];
