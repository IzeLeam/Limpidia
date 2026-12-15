// Modèle du formulaire : liste des cases, valeurs par défaut, validation et textes qui dépendent du millésime.
// Partagé par le navigateur (saisie, calcul instantané) et le serveur (nettoyage avant enregistrement).
import { casesMembre, RENTES, RENTES_CI, calculerImpot } from "./impot.js";
import { PARAMETRES } from "./config.js";

export type Valeur = string | boolean;
export type Saisie = Record<string, Valeur>;
type Parametres = (typeof PARAMETRES)[keyof typeof PARAMETRES];

export const ANNEES = Object.keys(PARAMETRES).sort().reverse();
export const parametres = (annee: string): Parametres => (PARAMETRES as Record<string, Parametres>)[annee];

export const DEFICITS_RCM = ["2AA", "2AL", "2AM", "2AN", "2AQ", "2AR"]; // du plus ancien au plus récent
export const SCOLARITE = ["7EA", "7EB", "7EC", "7ED", "7EF", "7EG"];
export const ENTIERS = ["0CF", "0CG", "0CH", "0CI", "0CR", "0DJ", "0DN", "7DL", ...SCOLARITE];
export const NAISSANCES = ["0DA", "0DB"]; // facultatives : vide = non renseignée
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
  ["pensionsCapital", "Pensions de retraite en capital taxables à 7,5 %"],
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
];
export const ACOMPTES_PS = ["8HX", "8IX", "8HZ", "8IZ"];

export const MEMBRES: Record<string, string>[] = [0, 1, 2, 3].map(casesMembre);
export const codesLigne = (cle: string) => MEMBRES.map((m) => m[cle]);
const CODES_GRILLES = [...LIGNES_SALAIRES, ...LIGNES_PENSIONS].filter(([, , type]) => !type).flatMap(([cle]) => codesLigne(cle));
export const MONTANTS = [
  ...CODES_GRILLES, ...RENTES, ...RENTES_CI, "autresRevenus",
  "2DC", "2FU", "2TR", "2TS", "2GO", "2TT", "2TQ", "2TZ", "2DH", "2CH", "2VV", "2WW", "2XX", "2YY", "2ZZ",
  "2VM", "2VN", "2VO", "2VP", "3VG", "2CK", "2CA", ...DEFICITS_RCM, "2AB", "2DM",
  "6DE", "6GI", "6GJ", "6EL", "6EM", "6GP", "6GU", "6DG", "6DD", ...LIGNES_PER.flatMap(([, codes]) => codes),
  "4BE", "4BK", "4EB", "4BA", "4BL", "4EA", "4BB", "4BC", "4BD", "0XX", "8TI",
  "7UD", "7VA", "7UQ", "7UF", "7VC", "7UH", ...REPORTS_DONS, ...SYNDICATS, "7DB", "7DR", "7CD", "7CE", ...GARDE, ...GARDE_ALTERNEE,
  "7GZ", "7WN", "7WO", "7WM", "7WP", ...LOC_ANCIENS, ...LOC_NOUVEAUX, "7WL", "7WR", "autresReductions", "autresCredits",
  "8HV", "8EA", ...ACOMPTES_PS,
];
export const NUMERIQUES = [...ENTIERS, ...MONTANTS];
export const CASES = ["0BT", "0AL", "0AN", "0AP", "0AF", "0AW", "0AS", "0AG", ...codesLigne("ppvMajoree"), "2OP", "6QR", "7DQ", "7DG"];
const CASES_COUPLE = ["0AF", "0AS", "0DB", "6RT", "6NT", "6PT", "6QR", "7AE", "8IX", "8IZ"];
const CASES_SEUL = ["0BT", "0AL", "0AN", "0AW", "0AG"];
export const SITUATIONS = { M: "Marié(e)s", O: "Pacsé(e)s", C: "Célibataire ou union libre", D: "Divorcé(e) ou séparé(e)", V: "Veuf ou veuve" };
export const RESIDENCES = { M: "Métropole", I: "Guadeloupe, Martinique ou Réunion", G: "Guyane, Mayotte" };

// "35 000,50" → 35000.5 ; NaN si invalide
export const lire = (v: unknown) => (String(v).trim() === "" ? NaN : Number(String(v).replace(/\s/g, "").replace(",", ".")));

export const vierge = (): Saisie => ({
  annee: ANNEES[0], situation: "C", residence: "M",
  ...Object.fromEntries(NUMERIQUES.map((k) => [k, "0"])),
  ...Object.fromEntries(NAISSANCES.map((k) => [k, ""])),
  ...Object.fromEntries(CASES.map((k) => [k, false])),
});

// Une valeur reçue du navigateur n'est gardée que si sa case existe et que son type est le bon.
const LONGUEUR_MAX = 32;
function valeurAdmise(cle: string, v: unknown): v is Valeur {
  if (CASES.includes(cle)) return typeof v === "boolean";
  if (NUMERIQUES.includes(cle) || NAISSANCES.includes(cle)) return typeof v === "string" && v.length <= LONGUEUR_MAX;
  if (cle === "annee") return typeof v === "string" && ANNEES.includes(v);
  if (cle === "situation") return typeof v === "string" && v in SITUATIONS;
  if (cle === "residence") return typeof v === "string" && v in RESIDENCES;
  return false;
}

// Cases modifiées seulement (comparaisons) : les clés inconnues ou mal typées sont écartées.
export function nettoyerPartiel(entree: unknown): Saisie {
  if (!entree || typeof entree !== "object" || Array.isArray(entree)) return {};
  return Object.fromEntries(Object.entries(entree).filter(([k, v]) => valeurAdmise(k, v)));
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

const fmtEur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const eur = (x: number) => fmtEur.format(Math.round(x) || 0);

export type Validation = ReturnType<typeof valider>;

// Port de la validation de l'ancienne app : erreurs par case, cases sans objet, textes d'aide du millésime.
export function valider(s: Saisie) {
  const p = parametres(String(s.annee)) ?? parametres(ANNEES[0]);
  const couple = s.situation === "M" || s.situation === "O";
  const aCharge = personnesACharge(s);
  const ignores = new Set([
    ...(couple ? CASES_SEUL : [...Object.values(MEMBRES[1]), ...CASES_COUPLE]),
    // Colonnes des personnes à charge ouvertes selon leur nombre (enfants, alternée, invalides, rattachés)
    ...MEMBRES.slice(2).filter((_, j) => aCharge <= j).flatMap((m) => Object.values(m)),
    ...(aCharge < 1 ? ["6RU", "6NU", "6PU", "7AG"] : []),
    ...(p.revenus < 2026 ? LOC_NOUVEAUX : []),
  ]);
  const erreurs: Record<string, string> = {};
  const signaler = (k: string, msg: string) => {
    if (msg && !erreurs[k]) erreurs[k] = msg;
  };
  const v: Record<string, number> = {};

  for (const k of NUMERIQUES) {
    const ignore = ignores.has(k);
    const n = String(s[k] ?? "").trim() === "" ? 0 : lire(s[k]); // vide = 0, comme le simulateur officiel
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
    const t = String(s[k] ?? "").trim();
    const n = t === "" ? 0 : lire(t);
    v[k] = ignore ? 0 : n;
    if (!ignore && t !== "" && !(Number.isInteger(n) && n >= 1900 && n <= p.revenus)) signaler(k, `Année sur 4 chiffres, entre 1900 et ${p.revenus}.`);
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
  if (nb("0CG") > enfants) signaler("0CG", "Ne peut dépasser le nombre d'enfants à charge (0CF).");
  if (nb("0CI") > nb("0CH")) signaler("0CI", "Ne peut dépasser le nombre d'enfants en résidence alternée (0CH).");

  const sansPlafond = [["6RS", "6NS", "6PS"], ["6RT", "6NT", "6PT"], ["6RU", "6NU", "6PU"]]
    .some(([a, b, plaf]) => !ignores.has(plaf) && v[a] + v[b] > 0 && !(v[plaf] > 0));
  const chambord = "chambord" in p.dons75;
  const dons = p.dons75 as { plafond: number; chambord?: number; plafondFinAnnee?: number };
  const textes = {
    // code M : la case T ne joue que pour une personne seule non veuve ayant une personne à charge
    "0BT": couple ? ""
      : s.situation !== "V" && enfants + nb("0CH") + nb("0CR") + nb("0DJ") >= 1
        ? "Majoration d'une demi-part (un quart en résidence alternée)."
        : "Sans effet : il faut au moins une personne à charge, hors veuvage.",
    charges: `Les pensions fixées avant 2006 sont majorées de 25 %. Déduction plafonnée à ${eur(p.abattementEnfantMarie)} par enfant majeur.`,
    per: sansPlafond
      ? "Sans plafond saisi, les cotisations ne sont pas déduites : reportez celui de votre dernier avis d'impôt."
      : "Le plafond figure sur votre dernier avis d'impôt. La case 6QR vaut pour les couples mariés ou pacsés.",
    pensions: `Abattement de 10 % : au moins ${eur(p.pensions.min)} par pensionné, au plus ${eur(p.pensions.plafond)} pour le foyer`
      + ("plafondRetraites" in p.pensions && p.pensions.plafondRetraites
        ? `, dont ${eur(p.pensions.plafondRetraites)} au titre des pensions de retraite (projet de loi de finances).` : "."),
    foncier: `Micro-foncier : abattement de 30 %, jusqu'à ${eur(p.foncier.microPlafond)} de recettes. Il ne se cumule pas avec le régime réel. `
      + `Le déficit imputable sur le revenu global (4BC) est en principe limité à ${eur(p.foncier.deficitImputableMax)}.`,
    "l-7UQ": chambord ? "Dons pour la restauration du château de Chambord" : `Dons aux organismes d'aide aux personnes versés du 14.10 au 31.12.${p.revenus}`,
    dons: `Dons 7UD et 7VA : 75 % jusqu'à ${eur(dons.plafond)}`
      + (chambord ? `, Chambord : 75 % jusqu'à ${eur(dons.chambord ?? 0)}` : `, porté à ${eur(dons.plafondFinAnnee ?? 0)} avec les dons de fin d'année (7UQ)`)
      + ". L'excédent et les autres dons ouvrent droit à 66 %, dans la limite de 20 % du revenu imposable ; le surplus se reporte sur cinq ans.",
    "l-7WN": `Sommes versées en ${p.revenus}`,
    "l-7WP": `Report des sommes décidées en ${p.revenus - 1}`,
    annee: "provisoire" in p && p.provisoire ? "Paramètres du projet de loi de finances, à confirmer après le vote de la loi." : "",
  };
  const ok = Object.keys(erreurs).length === 0;
  const pourCalcul = { ...v, ...cases, situation: s.situation, residence: s.residence };
  return {
    p, ignores, erreurs, textes, ok,
    entetesDeficitsRcm: DEFICITS_RCM.map((_, i) => String(p.revenus - 6 + i)),
    entetesReports: REPORTS_DONS.map((_, i) => String(p.revenus - 5 + i)),
    resultat: ok ? calculerImpot(pourCalcul, String(s.annee)) : null,
  };
}

export type Resultat = NonNullable<Validation["resultat"]>;

// Reprise des dossiers enregistrés par l'ancienne app dans le navigateur (localStorage).

// Dossier au format v1 (noms de champs maison) → format v2 (codes de cases officiels).
function migrerV1(a: Record<string, string | boolean | undefined>): Record<string, unknown> {
  const micro = (a.foncierRegime ?? "micro") === "micro";
  const garde: Record<string, string> = {};
  const frais = lire(a.fraisGarde ?? "0");
  if (frais > 0) {
    const k = Math.min(3, Math.max(1, Math.trunc(lire(a.enfantsMoins6)) || 1));
    GARDE.slice(0, k).forEach((code) => { garde[code] = String(Math.round((frais / k) * 100) / 100); });
  }
  const v = {
    nom: a.nom, annee: a.annee ?? "2026", situation: a.situation === "couple" ? "M" : "C",
    "0CF": a.enfants, "0BT": Boolean(a.parentIsole),
    "1AJ": a.salaire1, "1BJ": a.salaire2, autresRevenus: a.autres,
    "2DC": a.dividendes, "2TR": a.interets, "2OP": Boolean(a.optionBareme), "2CK": a.acomptePFNL,
    foncierRegime: micro ? "micro" : "reel",
    "4BE": micro ? a.foncierRecettes : "0", reelRecettes: micro ? "0" : a.foncierRecettes,
    reelCharges: a.foncierCharges, reelInterets: a.foncierInterets,
    "7UD": a.donsAidePersonnes, "7UF": a.donsInteretGeneral, "7DB": a.emploiDomicile, ...garde,
    autresReductions: a.autresReductions, autresCredits: a.autresCredits,
    "8HV": a.pasPreleve, "8EA": a.avanceRICI,
  };
  return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined));
}

// Dossiers antérieurs au lot 4 : régime foncier et aide au calcul du réel → cases 4BA, 4BB, 4BC de la déclaration 2044.
function migrerFoncier(s: Record<string, unknown>): Record<string, unknown> {
  if (!("foncierRegime" in s)) return s;
  const { foncierRegime, ...reste } = s;
  const [recettes, charges, interets] = ["reelRecettes", "reelCharges", "reelInterets"].map((k) => lire(s[k] ?? "0"));
  if (foncierRegime !== "reel" || ![recettes, charges, interets].every(Number.isFinite)) return reste;
  const cents = (x: number) => String(Math.round(x * 100) / 100);
  const resultat = recettes - charges - interets;
  if (resultat >= 0) return { ...reste, "4BA": cents(resultat) };
  // Le déficit dû aux intérêts d'emprunt ne s'impute que sur les revenus fonciers ; le reste, sur le revenu global dans la limite légale.
  const horsInterets = -resultat - Math.max(0, interets - recettes);
  const global = Math.min(horsInterets, (parametres(String(s.annee)) ?? parametres(ANNEES[0])).foncier.deficitImputableMax);
  return { ...reste, "4BC": cents(global), "4BB": cents(-resultat - global) };
}

export type DossierNavigateur = { nom: string; saisie: Saisie };

// v2 : { courant, sims: { id: dossier } } ; v1 : même enveloppe, champs maison. Données illisibles → liste vide.
export function dossiersNavigateur(v2: string | null, v1: string | null): DossierNavigateur[] {
  const lister = (json: string | null, convertir: (a: Record<string, unknown>) => Record<string, unknown>) => {
    try {
      const e = JSON.parse(json ?? "null");
      if (!e?.sims || typeof e.sims !== "object") return [];
      return Object.values(e.sims as Record<string, Record<string, unknown>>).map((a) => {
        const brut = migrerFoncier(convertir(a));
        return { nom: typeof brut.nom === "string" && brut.nom ? brut.nom : "Sans nom", saisie: nettoyer(brut) };
      });
    } catch {
      return [];
    }
  };
  const actuels = lister(v2, (a) => a);
  return actuels.length ? actuels : lister(v1, (a) => migrerV1(a as Record<string, string | boolean | undefined>));
}
