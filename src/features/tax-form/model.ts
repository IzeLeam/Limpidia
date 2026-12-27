// Modèle du formulaire : liste des cases, valeurs par défaut, validation et textes qui dépendent du millésime.
// Partagé par le navigateur (saisie, calcul instantané) et le serveur (nettoyage avant enregistrement).
import { casesMembre, RENTES, RENTES_CI, calculerImpot } from "@/features/tax-engine/engine";
import { PARAMETRES } from "@/features/tax-engine/parameters";

export type Valeur = string | boolean;
export type Saisie = Record<string, Valeur>;
type Parametres = (typeof PARAMETRES)[keyof typeof PARAMETRES];

export const ANNEES = Object.keys(PARAMETRES).sort().reverse();
export const parametres = (annee: string): Parametres => (PARAMETRES as Record<string, Parametres>)[annee];

export const DEFICITS_RCM = ["2AA", "2AL", "2AM", "2AN", "2AQ", "2AR"]; // du plus ancien au plus récent
export const SCOLARITE = ["7EA", "7EB", "7EC", "7ED", "7EF", "7EG"];
export const ENTIERS = ["0CF", "0CG", "0CH", "0CI", "0CR", "0DJ", "0DN", "7DL", ...SCOLARITE];
// Années de naissance des personnes à charge : la case qui en donne le nombre, son libellé et une case par personne.
// Sans effet sur le calcul, demandées par la déclaration.
const suite = (lettre: string, premier: number, n: number) => Array.from({ length: n }, (_, i) => `0${lettre}${premier + i}`);
export const NAISSANCES_CHARGE: [nombre: string, libelle: string, codes: string[]][] = [
  ["0CF", "Années de naissance des enfants à charge", suite("F", 0, 6)],
  ["0CG", "Années de naissance des enfants titulaires de la carte d'invalidité", suite("G", 0, 3)],
  ["0CH", "Années de naissance des enfants en résidence alternée", suite("H", 1, 6)],
  ["0CI", "Années de naissance des enfants en résidence alternée titulaires de la carte d'invalidité", suite("I", 1, 3)],
  ["0CR", "Années de naissance des personnes invalides", suite("R", 0, 3)],
];
export const NAISSANCES = ["0DA", "0DB", ...NAISSANCES_CHARGE.flatMap(([, , codes]) => codes)]; // facultatives : vide = non renseignée
export const GARDE = ["7GA", "7GB", "7GC"];
export const GARDE_ALTERNEE = ["7GE", "7GF", "7GG"];
export const REPORTS_DONS = ["7XS", "7XT", "7XU", "7XW", "7XY"];
export const SYNDICATS = ["7AC", "7AE", "7AG"];
export const LOC_ANCIENS = ["7BK", "7BL", "7BM", "7BN", "7BO"];
export const LOC_NOUVEAUX = ["7AK", "7AL", "7AM", "7AN", "7AO"]; // conventions enregistrées à partir du 1.1.2026
export { RENTES, RENTES_CI };

// Lignes des grilles salaires et pensions, dans l'ordre du formulaire officiel ; clés de casesMembre().
export const LIGNES_SALAIRES: [string, string, "case"?][] = [
  ["salaires", "Salaires, avantages en nature, indemnités journalières"],
  ["particuliers", "Salariés des particuliers employeurs"],
  ["assistants", "Abattement forfaitaire des assistants maternels ou familiaux et des journalistes"],
  ["heuresSup", "Heures supplémentaires et jours de RTT exonérés"],
  ["pourboires", "Pourboires exonérés"],
  ["ppv", "Prime de partage de la valeur exonérée"],
  ["ppvMajoree", "Seuil d'exonération de la prime majoré", "case"],
  ["auteurs", "Droits d'auteur, fonctionnaires chercheurs"],
  ["chomage", "Allocations chômage, préretraite et autres revenus imposables"],
  ["fraisReels", "Frais réels"],
  ["salairesEtrangersCI", "Salaires de source étrangère avec crédit d'impôt égal à l'impôt français"],
  ["salairesEtrangers", "Autres salaires imposables de source étrangère"],
];
export const LIGNES_PENSIONS: [string, string][] = [
  ["pensions", "Pensions de retraite et rentes"],
  ["pensionsCapital", "Pensions de retraite en capital taxables à 7,5 %"],
  ["per", "Pensions en capital des plans d'épargne retraite"],
  ["invalidite", "Pensions d'invalidité"],
  ["alimentaires", "Pensions alimentaires perçues"],
  ["pensionsEtrangeresCI", "Pensions de source étrangère avec crédit d'impôt égal à l'impôt français"],
  ["pensionsEtrangeres", "Autres pensions imposables de source étrangère"],
];
export const LIGNES_PER: [string, string[]][] = [
  ["Cotisations PERP, Préfon, Corem, CGOS et assimilés", ["6RS", "6RT", "6RU"]],
  ["Cotisations aux plans d'épargne retraite (PER)", ["6NS", "6NT", "6NU"]],
  ["Plafond de déduction indiqué sur l'avis d'imposition", ["6PS", "6PT", "6PU"]],
  ["Cotisations aux PER déduites de vos bénéfices professionnels", ["6OS", "6OT", "6OU"]],
  ["Autres cotisations déjà déduites de vos bénéfices ou de votre salaire", ["6QS", "6QT", "6QU"]],
];
// Impôt et prélèvements sociaux déjà payés ou rendus, par déclarant
export const LIGNES_PAIEMENTS: [string, string[]][] = [
  ["Impôt retenu sur les salaires et pensions", ["8HV", "8IV"]],
  ["Acomptes d'impôt sur le revenu payés", ["8HW", "8IW"]],
  ["Acomptes de prélèvements sociaux payés", ["8HX", "8IX"]],
  ["Impôt sur le revenu déjà rendu", ["8HY", "8IY"]],
  ["Prélèvements sociaux déjà rendus", ["8HZ", "8IZ"]],
];
export const PERTES_PRETS = ["2TU", "2TV", "2TW", "2TX", "2TY"]; // de N-4 à N
export const PERTES_ASSURANCE_VIE = ["2VQ", "2VR", "2VS", "2VT", "2VU"]; // de N-5 à N-1
export const FIN_PENSIONS = ["1HK", "1HL", "1HP", "1HQ"];

export const MEMBRES: Record<string, string>[] = [0, 1, 2, 3].map(casesMembre);
export const codesLigne = (cle: string) => MEMBRES.map((m) => m[cle]);
const CODES_GRILLES = [...LIGNES_SALAIRES, ...LIGNES_PENSIONS].filter(([, , type]) => !type).flatMap(([cle]) => codesLigne(cle));
export const MONTANTS = [
  ...CODES_GRILLES, ...RENTES, ...RENTES_CI, "autresRevenus",
  "2DC", "2FU", "2TR", "2TS", "2GO", "2TT", "2TQ", "2TZ", "2DH", "2CH", "2VV", "2WW", "2XX", "2YY", "2ZZ",
  "2VM", "2VN", "2VO", "2VP", "3VG", "2CK", "2CA", ...DEFICITS_RCM, "2AB", "2DM",
  "2UU", ...PERTES_PRETS, "2CG", "2BH", "2DF", "2DG", "2DI", ...PERTES_ASSURANCE_VIE, "3VH",
  "6DE", "6GI", "6GJ", "6EL", "6EM", "6GP", "6GU", "6DG", "6DD", ...LIGNES_PER.flatMap(([, codes]) => codes),
  "4BE", "4BK", "4EB", "4BA", "4BL", "4EA", "4BB", "4BC", "4BD", "0XX", "8TI",
  "7UD", "7VA", "7UQ", "7UF", "7VC", "7UH", ...REPORTS_DONS, ...SYNDICATS, "7DB", "7DR", "7CD", "7CE", ...GARDE, ...GARDE_ALTERNEE,
  "7GZ", "7WN", "7WO", "7WM", "7WP", ...LOC_ANCIENS, ...LOC_NOUVEAUX, "7WL", "7WR", "autresReductions", "autresCredits",
  "8UT", "8TF", "8TK", "8EA", ...LIGNES_PAIEMENTS.flatMap(([, codes]) => codes),
];
export const NUMERIQUES = [...ENTIERS, ...MONTANTS];
export const CASES = ["0BT", "0AL", "0AN", "0AP", "0AF", "0AW", "0AS", "0AG", ...codesLigne("ppvMajoree"), "nonImposable2025", ...FIN_PENSIONS, "2OP", "4BN", "6QR", "6QW", "7DQ", "7DG"];
const CASES_COUPLE = ["0AF", "0AS", "0DB", "1HL", "6RT", "6NT", "6PT", "6OT", "6QT", "6QR", "7AE", ...LIGNES_PAIEMENTS.map(([, codes]) => codes[1])];
const CASES_SEUL = ["0BT", "0AL", "0AN", "0AW", "0AG"];
export const SITUATIONS = { M: "Marié(e)s", O: "Pacsé(e)s", C: "Célibataire ou union libre", D: "Divorcé(e) ou séparé(e)", V: "Veuf ou veuve" };
export const RESIDENCES = { M: "Métropole", I: "Guadeloupe, Martinique ou Réunion", G: "Guyane, Mayotte" };

// "35 000,50" → 35000.5, empty → 0, NaN when invalid
export const lire = (v: unknown) => Number(String(v ?? "").replace(/\s/g, "").replace(",", "."));
// An empty box means zero, and zero is always stored empty
export const emptyIfZero = (v: string) => (lire(v) === 0 ? "" : v);

export const vierge = (): Saisie => ({
  annee: ANNEES[0], situation: "C", residence: "M",
  ...Object.fromEntries([...NUMERIQUES, ...NAISSANCES].map((k) => [k, ""])),
  ...Object.fromEntries(CASES.map((k) => [k, false])),
});

// Une valeur reçue du navigateur n'est gardée que si sa case existe et que son type est le bon.
// L'année n'en est pas une : un dossier porte toujours sur la saison en cours.
const LONGUEUR_MAX = 32;
function valeurAdmise(cle: string, v: unknown): v is Valeur {
  if (CASES.includes(cle)) return typeof v === "boolean";
  if (NUMERIQUES.includes(cle) || NAISSANCES.includes(cle)) return typeof v === "string" && v.length <= LONGUEUR_MAX;
  if (cle === "situation") return typeof v === "string" && v in SITUATIONS;
  if (cle === "residence") return typeof v === "string" && v in RESIDENCES;
  return false;
}

// Cases modifiées seulement (comparaisons) : les clés inconnues ou mal typées sont écartées.
export function nettoyerPartiel(entree: unknown): Saisie {
  if (!entree || typeof entree !== "object" || Array.isArray(entree)) return {};
  return Object.fromEntries(Object.entries(entree).filter(([k, v]) => valeurAdmise(k, v))
    .map(([k, v]) => [k, NUMERIQUES.includes(k) ? emptyIfZero(String(v)) : v]));
}

// Dossier complet : les cases absentes reçoivent leur valeur par défaut.
export const nettoyer = (entree: unknown): Saisie => ({ ...vierge(), ...nettoyerPartiel(entree) });

// Écarts d'une comparaison par rapport au dossier.
export const ecarts = (base: Saisie, variante: Saisie): Saisie =>
  Object.fromEntries(Object.entries(variante).filter(([k, v]) => base[k] !== v));

function personnesACharge(s: Saisie) {
  return ["0CF", "0CH", "0CR", "0DJ", "0DN"].reduce((t, k) => {
    const n = lire(s[k]);
    return t + (Number.isInteger(n) && n > 0 ? n : 0);
  }, 0);
}

// L'administration exige en 8TK le total exact des revenus étrangers avec crédit d'impôt : sans lui, elle refuse le crédit
const totalEtrangers = (s: Saisie, ignores: Set<string>) => [...codesLigne("salairesEtrangersCI"), ...codesLigne("pensionsEtrangeresCI"), "4BK", "4BL"]
  .reduce((t, k) => t + (ignores.has(k) ? 0 : Math.round(lire(s[k])) || 0), 0);

const fmtEur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const eur = (x: number) => fmtEur.format(Math.round(x) || 0);

export type Validation = ReturnType<typeof valider>;

// Port de la validation de l'ancienne app : erreurs par case, cases sans objet, textes d'aide du millésime.
export function valider(s: Saisie) {
  const p = parametres(String(s.annee)) ?? parametres(ANNEES[0]);
  const couple = s.situation === "M" || s.situation === "O";
  const aCharge = personnesACharge(s);
  const ignores = new Set([
    ...(s.situation === "V" ? [] : ["0AG"]), // war widows only, refused otherwise
    ...(couple ? CASES_SEUL : [...Object.values(MEMBRES[1]), ...CASES_COUPLE]),
    // Colonnes des personnes à charge ouvertes selon leur nombre (enfants, alternée, invalides, rattachés)
    ...MEMBRES.slice(2).filter((_, j) => aCharge <= j).flatMap((m) => Object.values(m)),
    ...(aCharge < 1 ? ["6RU", "6NU", "6PU", "6OU", "6QU", "7AG", "1HP"] : []),
    ...(aCharge < 2 ? ["1HQ"] : []),
    ...NAISSANCES_CHARGE.flatMap(([nombre, , codes]) => codes.slice(Math.max(0, Math.trunc(lire(s[nombre]) || 0)))),
    ...(p.revenus < 2026 ? LOC_NOUVEAUX : []),
    ...(p.revenus === 2026 ? [] : ["nonImposable2025"]), // exception limitée aux revenus 2026 (LF 2027 art. 7, II)
    ...(p.reductions.scolarite.college ? [] : SCOLARITE),
  ]);
  const erreurs: Record<string, string> = {};
  const signaler = (k: string, msg: string) => {
    if (msg && !erreurs[k]) erreurs[k] = msg;
  };
  const v: Record<string, number> = {};

  for (const k of NUMERIQUES) {
    const ignore = ignores.has(k);
    const n = lire(s[k]);
    if (!ignore) {
      if (!Number.isFinite(n)) signaler(k, "Saisissez un nombre.");
      else if (n < 0) signaler(k, "Le montant doit être positif ou nul.");
      else if (ENTIERS.includes(k) && !Number.isInteger(n)) signaler(k, "Saisissez un nombre entier.");
      else if (k === "4BE" && n > p.foncier.microPlafond) signaler(k, `Au-delà de ${eur(p.foncier.microPlafond)} de recettes, le régime réel s'applique.`);
    }
    v[k] = ignore ? 0 : n;
  }
  for (const k of NAISSANCES) {
    const ignore = ignores.has(k);
    const n = lire(s[k]);
    v[k] = ignore ? 0 : n;
    if (!ignore && n !== 0 && !(Number.isInteger(n) && n >= 1900 && n <= p.revenus)) signaler(k, `Année sur 4 chiffres, entre 1900 et ${p.revenus}.`);
  }
  const cases = Object.fromEntries(CASES.map((k) => [k, !ignores.has(k) && s[k] === true]));

  const nb = (k: string) => (Number.isFinite(v[k]) ? v[k] : 0);
  const enfants = nb("0CF");
  if (GARDE.filter((k) => v[k] > 0).length > enfants) signaler("7GA", "Plus d'enfants gardés que d'enfants à charge (0CF).");
  if (GARDE_ALTERNEE.filter((k) => v[k] > 0).length > nb("0CH")) signaler("7GE", "Plus d'enfants gardés que d'enfants en résidence alternée (0CH).");
  if (nb("7EA") + nb("7EC") + nb("7EF") > enfants + nb("0DJ")) signaler("7EA", "Plus d'enfants scolarisés que d'enfants à charge ou rattachés (0CF, 0DJ).");
  if (nb("7EB") + nb("7ED") + nb("7EG") > nb("0CH")) signaler("7EB", "Plus d'enfants scolarisés que d'enfants en résidence alternée (0CH).");
  if (nb("4BE") > 0 && nb("4BA") + nb("4BB") + nb("4BC") > 0) signaler("4BE", "Le micro-foncier ne se cumule pas avec le régime réel (4BA à 4BC).");
  if (nb("4BK") > nb("4BE")) signaler("4BK", "Ne peut dépasser les recettes brutes (4BE).");
  if (nb("4BL") > nb("4BA")) signaler("4BL", "Ne peut dépasser les revenus fonciers imposables (4BA).");
  if (nb("3VG") > 0 && nb("3VH") > 0) signaler("3VH", "Remplissez le gain (3VG) ou la perte (3VH), pas les deux.");
  if (nb("2TT") > 0 && ["2TU", "2TV", "2TW", "2TX"].some((k) => nb(k) > 0)) signaler("2TU", "Retirez d'abord ces pertes de vos intérêts (2TT), puis inscrivez ce qu'il en reste.");
  if (nb("2UU") > nb("2VV") + nb("2WW")) signaler("2UU", "Répartissez tout ce montant entre 2VV et 2WW.");
  if (nb("0CG") > enfants) signaler("0CG", "Ne peut dépasser le nombre d'enfants à charge (0CF).");
  if (nb("0CI") > nb("0CH")) signaler("0CI", "Ne peut dépasser le nombre d'enfants en résidence alternée (0CH).");

  // Answers the official site refuses: shown on the box, the estimate goes on
  const notices: Record<string, string> = {};
  const notice = (codes: string[], when: boolean, text: string) => {
    if (when) for (const k of codes) if (!ignores.has(k) && (v[k] > 0 || cases[k])) notices[k] ??= text;
  };
  notice(["7DR", "7DL", "7DQ", "7DG"], !(nb("7DB") > 0), "Remplissez aussi vos dépenses (7DB) : sans elles, cette case est refusée.");
  notice(["7DL"], nb("7DL") > 9, "Neuf ascendants au plus.");
  notice(["7WN", "7WO"], !(nb("7WN") > 0 && nb("7WO") > 0), "Les cases 7WN et 7WO vont ensemble : remplissez les deux.");
  notice(["7WN"], nb("7WN") > nb("7WO"), "Ne peut dépasser le total décidé (7WO).");
  notice(["7WM"], !(nb("7WN") > 0) || nb("7WM") < nb("7WN"), "À remplir avec les sommes versées (7WN), et au moins égale à elles.");
  notice(["7WP"], nb("7WN") + nb("7WO") > 0, `Ne se cumule pas avec les versements de ${p.revenus} (7WN et 7WO).`);
  notice(["7WP"], nb("7WP") > 30500, `Au plus ${eur(30500)}.`);
  notice(["6QR"], !["6PS", "6PT"].every((k) => nb(k) > 0), "Remplissez les plafonds des deux déclarants (6PS et 6PT).");
  notice(["4EA"], nb("4BE") > 0, "Ne se cumule pas avec le micro-foncier (4BE).");
  notice(["4EB"], nb("4BA") + nb("4BB") + nb("4BC") > 0, "Ne se cumule pas avec le régime réel (4BA à 4BC).");
  notice(RENTES_CI, true, "Le simulateur officiel ne calcule pas ces rentes : notre montant reste à vérifier.");
  for (const m of MEMBRES) {
    const wages = ["salaires", "particuliers", "auteurs", "chomage", "salairesEtrangersCI", "salairesEtrangers"].map((k) => nb(m[k]));
    notice([m.fraisReels], wages.every((x) => x === 0), "Remplissez aussi les salaires correspondants.");
  }

  const sansPlafond = [["6RS", "6NS", "6PS"], ["6RT", "6NT", "6PT"], ["6RU", "6NU", "6PU"]]
    .some(([a, b, plaf]) => !cases["6QW"] && !ignores.has(plaf) && v[a] + v[b] > 0 && !(v[plaf] > 0));
  const etrangers = totalEtrangers(s, ignores);
  // Revenus de placement et part déclarée comme déjà soumise aux prélèvements sociaux
  const preleves = nb("2BH") + nb("2CG") + nb("2DF") + nb("2DG");
  const chambord = "chambord" in p.dons75;
  const textes = {
    // code M : la case T ne joue que pour une personne seule non veuve ayant une personne à charge
    "0BT": cases["0BT"] && (s.situation === "V" || enfants + nb("0CH") + nb("0CR") + nb("0DJ") < 1)
      ? "Sans effet : il faut au moins une personne à charge, hors veuvage." : "",
    per: sansPlafond
      ? "Sans plafond saisi, les cotisations ne sont pas déduites : reportez celui de votre dernier avis d'impôt."
      : "",
    "8TK": etrangers === 0 || nb("8TK") === etrangers ? ""
      : nb("8TK") > 0 ? `Vos revenus étrangers avec crédit d'impôt font ${eur(etrangers)} : si le total diffère ici, l'administration peut refuser le crédit.`
        : `Laissez vide : nous reporterons ${eur(etrangers)}, le total de vos revenus étrangers avec crédit d'impôt.`,
    preleves: preleves > 0 ? "" : "Aucune de ces cases n'est remplie : nous supposons que votre banque a déjà tout prélevé.",
    "l-7UQ": chambord ? "Dons pour la restauration du château de Chambord" : `Dons aux organismes d'aide aux personnes versés du 14.10 au 31.12.${p.revenus}`,
    scolarite: p.reductions.scolarite.college ? "" : "Réduction supprimée par la loi de finances pour 2027, dès les revenus 2026.",
    "l-7WN": `Sommes versées en ${p.revenus}`,
    "l-7WP": `Report des sommes décidées en ${p.revenus - 1}`,
    annee: "provisoire" in p && p.provisoire ? "Paramètres de la loi de finances adoptée le 18 décembre 2026, à confirmer après sa promulgation." : "",
  };
  const ok = Object.keys(erreurs).length === 0;
  const pourCalcul = { ...v, ...cases, situation: s.situation, residence: s.residence };
  return {
    p, ignores, erreurs, notices, textes, ok,
    entetesDeficitsRcm: DEFICITS_RCM.map((_, i) => String(p.revenus - 6 + i)),
    entetesPertesPrets: PERTES_PRETS.map((_, i) => String(p.revenus - 4 + i)),
    entetesPertesAssuranceVie: PERTES_ASSURANCE_VIE.map((_, i) => String(p.revenus - 5 + i)),
    entetesReports: REPORTS_DONS.map((_, i) => String(p.revenus - 5 + i)),
    resultat: ok ? calculerImpot(pourCalcul, String(s.annee)) : null,
  };
}

export type Resultat = NonNullable<Validation["resultat"]>;

// Cases à reporter sur la déclaration en ligne, rubrique par rubrique : celles qui sont remplies et ont un objet,
// montants arrondis à l'euro comme le demande le site officiel.
const RUBRIQUES: [(code: string) => boolean, string][] = [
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
const ORDRE = ["État civil et personnes à charge", "Traitements, salaires, pensions et rentes", "Revenus des valeurs et capitaux mobiliers",
  "Plus-values", "Revenus fonciers", "Revenus exceptionnels", "Charges déductibles", "Réductions et crédits d'impôt", "Divers"];

export type LigneReport = { code: string; valeur: string; rubrique: string };

export function aReporter(saisie: Saisie, ignores: Set<string>): LigneReport[] {
  const s = lire(saisie["8TK"]) > 0 ? saisie : { ...saisie, "8TK": String(totalEtrangers(saisie, ignores)) };
  return [...NUMERIQUES, ...NAISSANCES, ...CASES]
    .filter((k) => /^\d[A-Z0-9]{2}$/.test(k) && !ignores.has(k))
    .map((code) => ({
      code, valeur: s[code] === true ? "cochée" : String(Math.round(lire(s[code])) || ""),
      rubrique: RUBRIQUES.find(([t]) => t(code))?.[1] ?? "Divers",
    }))
    .filter((l) => l.valeur)
    .sort((a, b) => ORDRE.indexOf(a.rubrique) - ORDRE.indexOf(b.rubrique));
}

// Le dossier sous la forme attendue par le simulateur officiel, modèle simplifié ou complet (mêmes noms de cases).
export const champsOfficiels = (s: Saisie, ignores: Set<string>): [string, string][] => [
  ["pre_situation_famille", String(s.situation)],
  ["pre_situation_residence", String(s.residence)],
  // Plafonds d'épargne retraite : le site nomme APS la case affichée 6PS, et refuse la saisie sans BPS, CPS et DPS (années antérieures)
  ...aReporter(s, ignores).flatMap(({ code, valeur }): [string, string][] => (/^6P[STU]$/.test(code)
    ? [..."ABCD"].map((x): [string, string] => [x + code.slice(1), x === "A" ? valeur : "0"])
    : [[code, valeur === "cochée" ? "1" : valeur]])),
];
