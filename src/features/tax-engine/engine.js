import { PARAMETRES } from './parameters';

// Arrondi à l'euro le plus proche, comme la fonction arr() du code M de la DGFiP.
// Same margins as the official program: 1335 × 0.7 must round as 934.5, not as the 934.4999… a float gives
const arr = (x) => Math.sign(x) * Math.floor(Math.abs(x) + 0.50005);
const floor = (x) => Math.floor(x + 0.000001);

export function impotUnePart(q, bareme) {
  return bareme.reduce((s, [bas, haut, taux]) => (q > bas ? s + (Math.min(q, haut) - bas) * taux : s), 0);
}

const somme = (xs) => xs.reduce((s, x) => s + x, 0);

// Cases des traitements, salaires et pensions d'un membre du foyer :
// 0 = déclarant 1, 1 = déclarant 2, 2 et 3 = 1re et 2e personnes à charge (colonnes du formulaire officiel).
export function casesMembre(i) {
  const L = 'ABCD'[i];
  const G = 'GHIJ'[i];
  return {
    salaires: `1${L}J`, particuliers: `1${L}A`, assistants: `1${G}A`, heuresSup: `1${G}H`, pourboires: `1P${'BCDE'[i]}`,
    ppv: `1${L}D`, ppvMajoree: `1${L}V`, auteurs: `1${G}F`, chomage: `1${L}P`, fraisReels: `1${L}K`,
    salairesEtrangersCI: `1${L}F`, salairesEtrangers: `1${L}G`,
    pensions: `1${L}S`, pensionsCapital: `1${L}T`, per: `1${L}I`, invalidite: `1${L}Z`, alimentaires: `1${L}O`,
    pensionsEtrangeresCI: `1${L}L`, pensionsEtrangeres: `1${L}M`,
  };
}
// Rentes viagères à titre onéreux, par âge d'entrée en jouissance (et non par membre).
export const RENTES = ['1AW', '1BW', '1CW', '1DW'];
export const RENTES_CI = ['1AR', '1BR', '1CR', '1DR'];

// Saisie indexée par les codes de cases du simulateur officiel (1AJ, 7UF…).
// Clés sans code officiel : situation (case M/O/C/D/V), residence (M/I/G), autresRevenus, autresReductions, autresCredits,
// nonImposable2025 (retraité dont l'impôt 2025 n'a pas été recouvré : LF 2027 art. 7, II).
export const CASES_DEFAUT = {
  situation: 'C', residence: 'M', '0DA': 0, '0DB': 0,
  '0BT': false, '0AL': false, '0AN': false, '0AP': false, '0AF': false, '0AW': false, '0AS': false, '0AG': false,
  '0CF': 0, '0CG': 0, '0CH': 0, '0CI': 0, '0CR': 0, '0DJ': 0, '0DN': 0,
  ...Object.fromEntries([0, 1, 2, 3].flatMap((i) => Object.entries(casesMembre(i))
    .map(([k, code]) => [code, k === 'ppvMajoree' ? false : 0]))),
  ...Object.fromEntries([...RENTES, ...RENTES_CI].map((k) => [k, 0])),
  autresRevenus: 0,
  ...Object.fromEntries(['2DH', '2CH', '2VV', '2WW', '2XX', '2YY', '2ZZ', '2DC', '2FU', '2TS', '2GO', '2TR', '2TT', '2TQ', '2TZ',
    '2CA', '2AB', '2CK', '2AA', '2AL', '2AM', '2AN', '2AQ', '2AR', '2DM', '2VM', '2VN', '2VO', '2VP', '3VG'].map((k) => [k, 0])),
  '2OP': false, nonImposable2025: false,
  '6DE': 0, '6GI': 0, '6GJ': 0, '6EL': 0, '6EM': 0, '6GP': 0, '6GU': 0, '6DG': 0, '6DD': 0,
  '6RS': 0, '6RT': 0, '6RU': 0, '6NS': 0, '6NT': 0, '6NU': 0, '6PS': 0, '6PT': 0, '6PU': 0, '6QR': false,
  ...Object.fromEntries(['4BE', '4BK', '4EB', '4BA', '4BL', '4EA', '4BB', '4BC', '4BD', '0XX', '8TI'].map((k) => [k, 0])),
  ...Object.fromEntries(['7UD', '7UQ', '7UF', '7UH', '7XS', '7XT', '7XU', '7XW', '7XY', '7VA', '7VC', '7AC', '7AE', '7AG',
    '7DB', '7DR', '7DL', '7CD', '7CE', '7GA', '7GB', '7GC', '7GE', '7GF', '7GG', '7EA', '7EB', '7EC', '7ED', '7EF', '7EG', '7GZ',
    '7WN', '7WO', '7WM', '7WP', '7BK', '7BL', '7BM', '7BN', '7BO', '7AK', '7AL', '7AM', '7AN', '7AO', '7WL', '7WR'].map((k) => [k, 0])),
  '7DQ': false, '7DG': false, autresReductions: 0, autresCredits: 0,
  '8HV': 0, '8EA': 0, '8HX': 0, '8IX': 0, '8HZ': 0, '8IZ': 0,
  ...Object.fromEntries(['8IV', '8HW', '8IW', '8HY', '8IY', '8TF', '2BH', '2CG', '2DF', '2DG', '2DI',
    '6OS', '6OT', '6OU', '6QS', '6QT', '6QU'].map((k) => [k, 0])),
  '6QW': false,
};

const pos = (x) => (x > 0 ? 1 : 0);

// Répartit un abattement entre les revenus d'une personne au prorata ; le dernier revenu reçoit le reste
// pour que la somme soit exacte (code M : ABTS1AJ…, APR1AS…, variables VARTMP1 et VARTMP2).
function repartir(total, montants) {
  const tout = somme(montants);
  let deja = 0;
  return montants.map((x, j) => {
    const part = j === 0 || somme(montants.slice(j + 1)) > 0 ? (x > 0 ? arr((total * x) / tout) : 0) : Math.max(0, total - deja);
    deja += part;
    return part;
  });
}
const b = (x) => (x ? 1 : 0);

// Nombre de parts et plafonnement du quotient familial : transcription du code M 2025
// (chap-6 règles 601000-601120 ; chap-51 règles 511350-511370 ; res-ser1 règles 111000-111070).
// Hypothèse : pas de décès du conjoint dans l'année (case 0AZ absente du modèle simplifié).
export function partsEtPlafond(c, p) {
  const anneeRev = p.revenus;
  const AM = b(c.situation === 'M' || c.situation === 'O');
  const AC = b(c.situation === 'C');
  const AD = b(c.situation === 'D');
  const AV = b(c.situation === 'V');
  const seul = 1 - AM;
  // Cases réservées aux couples ou aux personnes seules, comme dans le formulaire officiel.
  const BT = b(c['0BT']) * seul;
  const AL = b(c['0AL']) * seul;
  const AN = b(c['0AN']) * seul;
  const AW = b(c['0AW']) * seul;
  const AG = b(c['0AG']) * seul;
  const AP = b(c['0AP']);
  const AF = b(c['0AF']) * AM;
  const AS = b(c['0AS']) * AM;
  const CF = c['0CF']; const CG = c['0CG']; const CH = c['0CH']; const CI = c['0CI'];
  const CR = c['0CR']; const DJ = c['0DJ'];
  const AGV = c['0DA'] > 0 ? anneeRev - c['0DA'] : 0;
  const AGC = c['0DB'] > 0 ? anneeRev - c['0DB'] : 0;
  const LIM = p.ages.anciensCombattants;

  const EAC = CF + DJ;
  const PAC = EAC + CR;
  const NSM = 1 + AM + AV * Math.min(EAC + CH + CR, 1);
  const NPA = PAC - 0.5 * Math.min(PAC, 2);
  const NIN = (AP + AF + CG + CR) * 0.5;
  const NCC = AS * AM * (1 - pos(AP + AF)) * 0.5 * pos(Math.max(AGV + 1 - LIM, AGC + 1 - LIM));
  const NPS = pos(PAC) * BT * pos(2 - NSM) * 0.5;
  const W74 = AW * (AGV - LIM >= 0 ? 1 : 0);
  const NSA = (1 - pos(PAC + CH))
    * Math.min(AG + AL * (1 - AN) * (1 - W74) + AW * pos(Math.max(AGV + 1 - LIM, AGC + 1 - LIM)), 1)
    * (1 - AP) * pos(2 - NSM) * 0.5;

  // Situation de famille codée (SFUTILE), utile ici pour les seuls compléments sans personne à charge.
  const BOOL_V = AV * ((1 - pos(PAC + CH)) + pos(PAC + CH) * (3 - b(EAC + CH === 0)));
  const CDV = pos(BOOL_V + AC + AD);
  const sansPac = 1 - pos(PAC + CH);
  const SFCD1 = (15 * AN * (1 - AP) * (1 - AG) * (1 - W74) + 2 * AP * (1 - AL) + 14 * AG * (1 - AP) * (1 - W74) + 7 * W74 * (1 - AP))
    * (1 - AL) * CDV * sansPac;
  const SFL = AL * CDV * sansPac
    * (2 * AP + 9 * (1 - W74) * (1 - AP) * (1 - AG) * (1 - AN) + 7 * W74 * (1 - AP)
      + 15 * AN * (1 - W74) * (1 - AG) * (1 - AP) + 14 * AG * (1 - W74) * (1 - AP));
  const SFM = AM * (AP * (2 - AF) + 3 * (1 - AP) * AF
    + 4 * (1 - AP) * (1 - AF) * AS * pos(b(AGV - LIM >= 0) + b(AGC - LIM >= 0)));
  const SFCD2 = pos(PAC + CH) * pos(AC + AD + b(BOOL_V === 2))
    * (AP * (10 * BT * (1 - AV) + 2 * AV + 2 * (1 - AV) * (1 - BT)) + (1 - AP) * 11 * BT * (1 - AV));
  const SFV1 = 2 * AP * b(BOOL_V === 3);
  const SF = SFM + SFCD1 + SFCD2 + SFV1 + SFL;
  const NSA2 = Math.min(sansPac * (b(SF === 14) + b(SF === 7) + b(SF === 15) * (1 - pos(NIN))), 1) * 0.5;

  // Résidence alternée : quarts de part
  const autres = CF + CR + DJ;
  const NBQAR1 = b(autres === 0) * (0.5 * (CH - 2) * pos(CH - 2) + 0.25 * pos(CH) + 0.25 * pos(CH - 1));
  const NBQAR2 = b(autres === 1) * (0.5 * (CH - 1) * pos(CH - 1) + 0.25 * pos(CH));
  const NBQAR3 = b(autres >= 2) * 0.5 * CH;
  const NBQAR4 = 0.25 * CI;
  const BOOL_0BT = BT * pos(AC + AD);
  const NBQART = BOOL_0BT * b(autres === 0) * (0.25 * b(CH === 1) + 0.5 * b(CH >= 2));
  const NBQAR = NBQAR1 + NBQAR2 + NBQAR3 + NBQAR4 + NBQART;

  const parts = NSM + NPA + NIN + NPS + NSA + NCC + NBQAR;
  const partsBase = 1 + AM;

  // Plafonnement
  const D = p.plafondDemiPart;
  const COMP = p.plafondParentIsole;
  const VAR0BT = BT * (1 - AV);
  const NBMIQAR = (1 - VAR0BT) * (
    b(autres === 0) * (2 * (CH - 2) * pos(CH - 2) + pos(CH) + pos(CH - 1))
    + b(autres === 1) * (2 * (CH - 1) * pos(CH - 1) + pos(CH))
    + b(autres >= 2) * 2 * CH);
  const NB0BTMIQAR = VAR0BT * b(autres === 0) * 2 * (CH - 2) * pos(CH - 2);
  const NB0BT2MIQAR = VAR0BT * b(autres === 0) * (pos(CH) + pos(CH - 1));
  const NB0BTQAR = VAR0BT * (b(autres === 1) * (2 * (CH - 1) * pos(CH - 1) + pos(CH)) + b(autres >= 2) * 2 * CH);
  const PLAQAR = arr((D / 2) * (NBMIQAR + NB0BTMIQAR + NB0BTQAR + CI) + (COMP / 2) * NB0BT2MIQAR);
  const PLAFCDPART = AL * p.plafondDemiPartL;
  const PLANT = PLAQAR + D * 2 * (parts - NBQAR - 1 - AM)
    - (2 * D - COMP) * 2 * NPS * (AC + AD + AV * (1 - BT)) * Math.min(1, EAC)
    - (D - PLAFCDPART) * (1 - AM) * 2 * NSA * (1 - W74) * (1 - AG);
  const PLACOMP = p.complementVeuf * pos(AV * (CF + DJ + CH + CR))
    + 2 * p.complementInvalidite * Math.max(0, NIN + NSA2 + NCC)
    + arr((p.complementInvalidite / 2) * CI);

  return { parts, partsBase, plafond: PLANT, complement: PLACOMP, AGV, AGC, AP, AF, AM };
}

// Ordre suivi (code M 2025, chap-4 / chap-51 / chap-52) : revenus catégoriels → revenu imposable arrondi
// → barème et plafonnement du QF → décote → réductions → impositions proportionnelles (PFU)
// → seuil de recouvrement → crédits → prélèvements déjà payés.
function calculer(saisie, p) {
  const c = { ...CASES_DEFAUT, ...saisie };
  const couple = c.situation === 'M' || c.situation === 'O';

  // 1. Traitements, salaires, pensions et rentes (code M : chap-81, chap-88).
  const { taux: tAbat, min, max } = p.abattement;
  const abattre = (x) => (x > 0 ? Math.max(Math.min(x, min), Math.min(max, arr(x * tAbat))) : 0);
  const lim = p.salaires;
  const membres = [0, 1, 2, 3].map((i) => {
    const code = casesMembre(i);
    const v = (k) => (i === 1 && !couple ? 0 : c[code[k]]);
    // Heures supplémentaires et prime de partage : seule la part au-delà de l'exonération est imposable (COD1GHRET, COD1ADRET).
    const heuresSupExo = Math.min(lim.heuresSupExonerees, v('heuresSup'));
    const ppvExo = Math.min(lim.ppvExoneree * (1 + b(v('ppvMajoree'))), v('ppv'));
    // Ordre du code M (TSBNV, ABTS1AJ…) : il décide quel revenu reçoit l'arrondi de la répartition.
    const salaires = [v('salaires'), v('salairesEtrangersCI'), v('salairesEtrangers'), v('chomage'), v('particuliers'),
      v('auteurs'), v('heuresSup') - heuresSupExo, v('ppv') - ppvExo];
    const brut = somme(salaires);
    // Abattement de 10 % ou frais réels s'ils sont supérieurs (10MINS, FRD, REP10)
    const dixPourcent = abattre(brut);
    const frais = v('fraisReels') > dixPourcent ? v('fraisReels') : 0;
    const deduction = Math.max(dixPourcent, frais);
    // Part exonérée retenue dans le revenu fiscal de référence, nette de sa quote-part d'abattement (chap-87 : XHSUP, XPRIM, XPOUR)
    const brutX = brut + heuresSupExo + ppvExo + v('pourboires');
    const dixX = abattre(brutX);
    const forfaitX = dixX >= v('fraisReels');
    const netX = brutX - (forfaitX ? dixX : frais);
    const partExo = (x) => (!forfaitX ? x : netX > 0 ? arr(floor(netX * 100 * (x / brutX)) / 100) : 0);
    const pensions = [v('pensions'), v('pensionsEtrangeresCI'), v('pensionsEtrangeres'), v('invalidite'), v('alimentaires')];
    const capital = v('pensionsCapital');
    return {
      brut, deduction, fraisReels: frais > 0, salaires,
      pensions, pensionsBrut: somme(pensions), retraites: pensions[0] + pensions[1] + pensions[2], per: v('per'),
      capitalNet: capital - arr(capital * p.pensions.taux),
      exonere: partExo(heuresSupExo) + partExo(ppvExo) + partExo(v('pourboires')),
      netActivite: brutX - deduction, // PERPSALN
      assistants: v('assistants'),
    };
  });
  const salairesNets = somme(membres.map((m) => m.brut - m.deduction));

  // Pensions : 10 % avec un minimum par pensionné, plafond par foyer réparti entre pensionnés (APB, PL_PB, ABPR)
  const pp = p.pensions;
  const apb = membres.map((m) => (m.pensionsBrut > 0 ? Math.max(Math.min(pp.min, m.pensionsBrut), arr(m.pensionsBrut * pp.taux)) : 0));
  const auMinimum = membres.map((m) => Math.min(pp.min, m.pensionsBrut) >= arr(m.pensionsBrut * pp.taux));
  let plafondPensions = pp.plafond;
  if (pp.plafondRetraites && !c.nonImposable2025) {
    // shortcut: sous-plafond de la LF 2027 (art. 7) appliqué à la part des retraites dans l'abattement de chacun ; à revoir avec le code M 2026.
    const retraites = somme(membres.map((m, i) => (m.pensionsBrut > 0 ? (apb[i] * m.retraites) / m.pensionsBrut : 0)));
    plafondPensions = arr(Math.min(pp.plafond, somme(apb) - retraites + Math.min(retraites, pp.plafondRetraites)));
  }
  const totalPensions = Math.min(somme(apb), plafondPensions);
  const reliquat = Math.max(0, arr(plafondPensions - somme(apb.filter((_, i) => auMinimum[i]))));
  const aRepartir = somme(apb.filter((_, i) => !auMinimum[i]));
  let dejaPensions = 0;
  const abattementsPensions = apb.map((a, i) => {
    const suivants = membres.slice(i + 1).some((m) => m.pensionsBrut > 0);
    const part = i === 0 || suivants
      ? arr(auMinimum[i] ? a : Math.min(a, aRepartir > 0 ? (reliquat * a) / aRepartir : 0))
      : Math.max(0, totalPensions - dejaPensions);
    dejaPensions += part;
    return part;
  });
  const abattementPensions = somme(abattementsPensions);
  // Les pensions en capital d'un PER (1AI…) s'ajoutent sans abattement (PRNNV).
  const pensionsNettes = somme(membres.map((m, i) => m.pensionsBrut - abattementsPensions[i] + m.per));

  // Rentes viagères à titre onéreux : fraction imposable selon l'âge d'entrée en jouissance (RVTOT)
  const rentesFrancaises = somme(RENTES.map((k, j) => arr(c[k] * p.rentesViageres[j])));
  const rentes = rentesFrancaises
    + somme(RENTES_CI.map((k, j) => arr(c[k] * p.rentesViageres[j])));

  // Pensions en capital (1AT…) : 7,5 % après abattement de 10 %, personnes à charge ensemble (IPCAPTAXV, C, P)
  const tc = p.pensionsCapital;
  const prelevementPensionsCapital = arr(membres[0].capitalNet * tc) + arr(membres[1].capitalNet * tc)
    + arr((membres[2].capitalNet + membres[3].capitalNet) * tc);

  // Base du crédit égal à l'impôt français (1AF…, 1AL…), nette de la quote-part d'abattement (REGCIAUTO).
  // shortcut: suppose la case 8TK remplie du même total, comme l'exige la notice ; sans elle, le code M n'accorde rien.
  // shortcut: ignore l'imputation d'un déficit de frais réels sur ces pensions (PRNDEF1AL).
  const salairesCI = somme(membres.map((m) => m.salaires[1] - repartir(m.deduction, m.salaires)[1]));
  const pensionsCI = somme(membres.map((m, i) => m.pensions[1] - repartir(abattementsPensions[i], m.pensions)[1]));
  const baseSalairesPensionsCI = salairesCI >= 0 ? Math.max(0, salairesCI + pensionsCI) : 0;

  // Capitaux mobiliers (code M chap-82). Sans l'option 2OP : PFU de 12,8 % (7,5 % pour 2VV, 2VO) ; avec : barème pour tout le foyer.
  const opt = Boolean(c['2OP']);
  const rc = p.rcm;
  // Abattement assurance-vie de plus de 8 ans, imputé dans l'ordre 2CH, 2DH, 2VV, 2WW (ABT2CH, ABT2DH, ABT2VV, RNABT2WW)
  let abattementAVRestant = rc.abattementAssuranceVie * (couple ? 2 : 1);
  const abattreAV = (x) => {
    const a = Math.min(x, abattementAVRestant);
    abattementAVRestant -= a;
    return x - a;
  };
  const net2CH = abattreAV(c['2CH']);
  const abattement2DH = c['2DH'] - abattreAV(c['2DH']);
  const net2VV = abattreAV(c['2VV']);
  const net2WW = abattreAV(c['2WW']);
  const abattementAssuranceVie = rc.abattementAssuranceVie * (couple ? 2 : 1) - abattementAVRestant;
  // Toujours au barème : assurance-vie, versements avant le 27.9.2017, hors prélèvement libératoire (RCMBAR)
  const rcmToujoursBareme = net2CH + c['2YY'] + c['2VN'];
  const rcm128 = c['2DC'] + c['2FU'] + c['2TS'] + c['2TR'] + c['2TT'] + arr(c['2GO'] * rc.majorationRegimePrivilegie)
    + net2WW + c['2ZZ'] + c['2VP'] + c['2TQ'] + c['2TZ'];
  const rcm75 = net2VV + c['2VO'];
  const rcmBrut = c['2DC'] + c['2FU'] + c['2TS'] + c['2GO'] + c['2TR'] + c['2TT'] + c['2TQ'] + c['2TZ']
    + c['2CH'] + c['2VV'] + c['2WW'] + c['2YY'] + c['2ZZ'] + c['2VN'] + c['2VO'] + c['2VP'];
  const abattementDividendes = opt ? arr(c['2DC'] * rc.abattementDividendes) + arr(c['2FU'] * rc.abattementDividendes) : 0;
  // Avec l'option seulement : frais (2CA) puis déficits antérieurs, du plus ancien au plus récent (RCMFR, REPRCM).
  // Le déficit de plus de six ans (2AA) non imputé est perdu ; des frais supérieurs aux revenus forment un déficit reportable (DEFRCMN).
  const rcmNetOption = rcmToujoursBareme + rcm128 + rcm75 - abattementDividendes;
  const fraisRcm = opt ? Math.min(c['2CA'], rcmNetOption) : 0;
  let rcmImposable = opt ? rcmNetOption - fraisRcm : rcmToujoursBareme;
  let deficitRcmImpute = 0;
  let deficitRcmReportable = opt ? c['2CA'] - fraisRcm : 0;
  ['2AA', '2AL', '2AM', '2AN', '2AQ', '2AR'].forEach((k, i) => {
    const imp = opt ? Math.min(c[k], rcmImposable) : 0;
    rcmImposable -= imp;
    deficitRcmImpute += imp;
    if (i > 0) deficitRcmReportable += c[k] - imp;
  });
  const rcmBareme = arr(rcmImposable);
  // Pour le relevé : montant brut au barème et part de l'abattement assurance-vie qui s'y rapporte
  const abattementAVBareme = opt ? abattementAssuranceVie - abattement2DH : c['2CH'] - net2CH;
  const rcmBrutBareme = rcmBareme + abattementAVBareme + abattementDividendes + fraisRcm + deficitRcmImpute;
  // Plus-values de cession (3VG, nettes des moins-values) : PFU, ou barème avec l'option (BTPM3VG)
  const plusValuesBareme = opt ? c['3VG'] : 0;
  const baseRcm128 = opt ? 0 : arr(rcm128); // RCMIMPTN
  const baseRcm75 = opt ? 0 : rcm75; // RCMIMPTR
  const basePfu = opt ? 0 : baseRcm128 + baseRcm75 + c['3VG'];
  // Un seul arrondi sur l'ensemble des impositions proportionnelles (ITP)
  const pfu = opt ? 0 : arr((baseRcm128 + c['3VG']) * rc.pfu + baseRcm75 * rc.pfuAssuranceVie);

  // Revenus fonciers (code M chap-83). Micro-foncier : recettes 4BE abattues de 30 % (RMF). Réel, résultats de la déclaration 2044 :
  // 4BA diminué de 4BB, puis de 4BC (l'excédent de 4BC s'impute sur le revenu global : DRCF), puis des déficits antérieurs 4BD (RFCG).
  const f = p.foncier;
  const microNet = c['4BE'] - arr(c['4BE'] * f.microAbattement);
  const anterieursMicro = Math.min(c['4BD'], microNet); // D4BD4BE
  const apres4BB = Math.max(0, c['4BA'] - c['4BB']);
  const deficitImputable = Math.max(0, c['4BC'] - apres4BB);
  const apres4BC = Math.max(0, apres4BB - c['4BC']);
  const anterieursReel = Math.min(c['4BD'], apres4BC);
  const reelNet = apres4BC - anterieursReel;
  const foncierNet = microNet - anterieursMicro + reelNet;
  // Déficits restant à reporter, avant expiration des plus anciens : 4BB non absorbé et 4BD non imputé
  const deficitReportable = Math.max(0, c['4BB'] - c['4BA']) + c['4BD'] - (c['4BE'] > 0 ? anterieursMicro : anterieursReel);
  // Part de source étrangère avec crédit égal à l'impôt français : nette d'abattement pour le crédit (REGCIAUTO, 8SGAUTO),
  // et aussi des déficits antérieurs pour le prélèvement à la source (R4BK, R4BL)
  const baseFoncierCI = c['4BK'] - arr(c['4BK'] * f.microAbattement) + c['4BL'];
  const foncierCI = (microNet > anterieursMicro
    ? Math.max(0, arr(c['4BK'] - arr(c['4BK'] * f.microAbattement) - (anterieursMicro * c['4BK']) / c['4BE'])) : 0)
    + (reelNet > 0 ? arr(c['4BL'] - (c['4BL'] * anterieursReel) / c['4BA']) : 0);
  const baseRevenusEtrangers = baseSalairesPensionsCI + baseFoncierCI;
  // Revenus exonérés retenus pour le taux effectif : 4EB après abattement de 30 % (RMFTEF), 4EA, 8TI
  const microExonere = c['4EB'] > 0 ? c['4BE'] + c['4EB'] - arr((c['4BE'] + c['4EB']) * f.microAbattement) - microNet : 0;
  const exoneresTauxEffectif = c['8TI'] + c['4EA'] + microExonere;

  // 2. Revenu net global, abattements spéciaux, revenu net imposable arrondi (code M : chap-7 RI1, ABTPA, ABTMA)
  const revenuBrutGlobal = salairesNets + pensionsNettes + rentes + c.autresRevenus + rcmBareme + plusValuesBareme + foncierNet;
  // Charges déductibles, imputées dans l'ordre du code M dans la limite du revenu restant (RBG2, RBL1, RPALE, RPALP, RDDIV, RD6DG, APERP)
  const rbg1 = revenuBrutGlobal - deficitImputable;
  let resteRevenu = Math.max(0, rbg1);
  const imputer = (x) => {
    const d = Math.min(x, resteRevenu);
    resteRevenu -= d;
    return d;
  };
  // CSG des placements déjà prélevée par la banque : déductible la même année si ces revenus sont au barème (DDCSG).
  const dejaPreleveAvecCsg = opt
    ? Math.min(c['2BH'] + c['2DF'], rcmBrut + c['2DM'] - c['2GO'] - c['2TQ'])
    : Math.min(c['2DF'], c['2CH'] + c['2YY'] + c['2VN']);
  const csgDeductible = imputer(c['6DE'] + arr(dejaPreleveAvecCsg * p.prelevementsSociaux.csgDeductible));
  const maj = p.majorationPensionsAvant2006;
  const plafondEnfant = p.abattementEnfantMarie;
  const pensionsEnfantsMajeurs = Math.min(arr(c['6GI'] * maj), plafondEnfant) + Math.min(arr(c['6GJ'] * maj), plafondEnfant)
    + Math.min(c['6EL'], plafondEnfant) + Math.min(c['6EM'], plafondEnfant);
  const pensionsAlimentaires = imputer(pensionsEnfantsMajeurs) + imputer(arr(c['6GP'] * maj) + c['6GU']);
  const deductionsDiverses = imputer(c['6DD']) + imputer(c['6DG']);
  // Épargne retraite : cotisations dans la limite du plafond de l'avis (6PS…), plafond du conjoint mutualisable (6QR).
  // Plafond ouvert par les revenus de l'année, moins l'épargne déjà déduite ailleurs (6OS, 6QS…) : il sert l'an prochain (PERPPLAFV),
  // ou dès cette année, multiplié par 4, aux personnes qui viennent de s'installer en France (6QW : PERPPLAFIMPV).
  const er = p.epargneRetraite;
  const nouveauxPlafondsPer = [['6OS', '6QS'], ['6OT', '6QT'], ['6OU', '6QU']].map(([a, d], i) => Math.max(0,
    Math.max(er.min, Math.min(er.max, arr(Math.max(0, membres[i].netActivite) * er.taux))) - c[a] - c[d]));
  const personnes = c['0CF'] + c['0CH'] + c['0CR'] + c['0DJ'] + c['0DN'];
  // A dependant only gets the newcomer ceiling when they are the only one (PERP_BOOL)
  const newcomerCeiling = (i) => (i < 2 || (personnes === 1 && membres[3].brut === 0) ? nouveauxPlafondsPer[i] * er.impatries : 0);
  const plafondsPer = ['6PS', '6PT', '6PU'].map((k, i) => (c['6QW'] ? newcomerCeiling(i) : c[k]));
  const cotV = c['6RS'] + c['6NS'];
  const cotC = couple ? c['6RT'] + c['6NT'] : 0;
  const plafV = plafondsPer[0];
  const plafC = couple ? plafondsPer[1] : 0;
  const mutualise = couple && c['6QR'];
  const perV = mutualise && cotV > plafV && plafC > cotC ? Math.min(cotV, plafV + plafC - cotC) : Math.min(cotV, plafV);
  const perC = mutualise && cotC > plafC && plafV > cotV ? Math.min(cotC, plafC + plafV - cotV) : Math.min(cotC, plafC);
  const perP = Math.min(c['6RU'] + c['6NU'], plafondsPer[2]);
  const epargneRetraite = imputer(perV) + imputer(perC) + imputer(perP);
  const chargesDeduites = csgDeductible + pensionsAlimentaires + deductionsDiverses + epargneRetraite;
  const rng = arr(Math.max(0, rbg1 - chargesDeduites));
  const q = partsEtPlafond(c, p);
  const pa = p.abattementPersonnesAgees;
  const age = p.ages.personnesAgees;
  const NDA = Math.min(Math.max(q.AGV + 1 - age, q.AP), 1) + Math.min(Math.max(q.AGC * q.AM + 1 - age, q.AF * q.AM), 1);
  const NAB = b(rng <= pa.revenuSimple) + b(rng <= pa.revenuDouble);
  const abattementPersonnesAgees = NDA * NAB * pa.montant;
  const abattementEnfantsMaries = c['0DN'] * p.abattementEnfantMarie;
  const rni = Math.max(0, rng - abattementPersonnesAgees - abattementEnfantsMaries);

  // 3-4. Parts, barème et plafonnement du quotient familial (code M : IS011, IS021, IN01 = max(IS011, IS021 - PLA)),
  // sur le revenu imposable augmenté des revenus exonérés retenus pour le taux effectif (RB01).
  const { parts, partsBase } = q;
  const plafond = q.plafond + q.complement;
  const impotPlafonne = (revenu) => {
    const bareme = arr(impotUnePart(arr(revenu) / parts, p.bareme) * parts);
    const referenceBrut = arr(impotUnePart(arr(revenu) / partsBase, p.bareme) * partsBase);
    return { bareme, referenceBrut, brut: Math.max(bareme, referenceBrut - plafond) };
  };
  // shortcut: taux effectif par simple ajout des exonérés au revenu imposable ; le code M recalcule tout le revenu (chap-teff), ce qui diffère si un abattement dépend du revenu.
  const baseTaux = rni + exoneresTauxEffectif;
  const normal = impotPlafonne(baseTaux);
  const qf = baseTaux / parts;
  const impotBareme = normal.bareme;
  const impotReference = normal.referenceBrut - plafond;
  const effetPlafonnement = normal.brut - impotBareme;
  // Indicateur de plafonnement pour le taux marginal : sans les compléments (code M : PLAFQF)
  const plafonne = normal.referenceBrut - q.plafond > impotBareme;
  // Revenus exceptionnels au quotient 4 : 4 × (impôt sur le revenu augmenté du quart − impôt sur le revenu) (RPQ4, IQUOTOT1, IPQ41)
  const quartExceptionnel = Math.floor(c['0XX'] / 4);
  const impotQuotient = c['0XX'] > 0 ? arr(4 * (impotPlafonne(baseTaux + quartExceptionnel).brut - normal.brut)) : 0;
  // Taux effectif : impôt ramené au prorata du revenu réellement imposable (ID11)
  const impotAvantTauxEffectif = normal.brut + impotQuotient;
  const impotBrut = exoneresTauxEffectif > 0
    ? arr((impotAvantTauxEffectif * arr(rni + c['0XX'])) / arr(baseTaux + c['0XX'])) : impotAvantTauxEffectif;
  const effetTauxEffectif = impotAvantTauxEffectif - impotBrut;

  // 4 bis. Réduction outre-mer, sur l'impôt après plafonnement (code M : ABADON1, IDOM11)
  const om = p.outreMer[c.residence];
  const reductionOutreMer = om ? arr(Math.min(impotBrut * om.taux, om.plafond)) : 0;
  const impotDom = impotBrut - reductionOutreMer;

  // 5. Décote, arrondie, sans seuil explicite (code M : DEC11)
  const forfait = p.decote[couple ? 'couple' : 'seul'];
  const decote = Math.min(impotDom, Math.max(0, arr(forfait - p.decote.taux * impotDom)));
  const impotApresDecote = impotDom - decote;

  // 6. Réductions d'impôt, imputées dans l'ordre du code M, chacune dans la limite de l'impôt restant (RREPA, RLOCANAH… RDONS, CRDIE).
  // Elles ne sont pas remboursables (IAD11 = IDOM11 - DEC11 - réductions).
  const r = p.reductions;
  let impotRestant = impotApresDecote;
  const reduire = (x) => {
    const y = Math.min(x, impotRestant);
    impotRestant -= y;
    return y;
  };
  // Dons à 75 % (BAALIM) ; l'excédent rejoint les dons à 66 % (EXCEDANTA…).
  const d75 = p.dons75;
  const donsAide = c['7UD'] + c['7VA'];
  const baseAide = d75.chambord === undefined
    ? Math.min(d75.plafondFinAnnee, Math.min(donsAide, d75.plafond) + Math.min(c['7UQ'], d75.plafondFinAnnee))
    : Math.min(donsAide, d75.plafond);
  const baseChambord = d75.chambord === undefined ? 0 : Math.min(c['7UQ'], d75.chambord);
  const excedent75 = donsAide + c['7UQ'] - baseAide - baseChambord;
  // Loc'Avantages : somme des loyers × taux de la case, arrondie (RLOCANA)
  const baseLoc = somme(Object.entries(r.locAvantages).map(([k, taux]) => c[k] * taux));
  // Prestation compensatoire : report 7WP, sinon versements de l'année proratisés si le total décidé dépasse 30 500 € (BPRESCOMP)
  const pc = r.prestationCompensatoire;
  const [verse, decide, capital] = [c['7WN'], c['7WO'], c['7WM']];
  const basePrestation = c['7WP'] > 0 ? c['7WP'] : arr(capital > 0
    ? (verse === capital ? (decide <= pc.plafond ? capital : arr((pc.plafond * capital) / decide))
      : capital > verse ? (decide <= pc.plafond ? verse : arr(pc.plafond * (capital / decide) * (verse / capital))) : 0)
    : (verse === decide ? Math.min(pc.plafond, verse)
      : decide > verse ? (decide <= pc.plafond ? verse : (pc.plafond * verse) / decide) : 0));
  const h = r.hebergement;
  const rs = r.renteSurvie;
  const baseRenteSurvie = Math.min(c['7GZ'], rs.plafond + rs.majoration * (c['0CF'] + c['0DJ'] + c['0DN']) + rs.majorationAlternee * c['0CH']);
  const sc = r.scolarite;
  // Dons à 66 % : reports des 5 années précédentes d'abord, plafond de 20 % du revenu imposable après charges (REVDON = RBL1, BONS)
  const dg = r.donsInteretGeneral;
  const plafondDons = arr(rng * dg.plafondRevenu);
  const donsAnnee = c['7UF'] + Math.min(c['7UH'], dg.plafondPartis) + c['7VC'] + excedent75;
  const reportsDons = c['7XS'] + c['7XT'] + c['7XU'] + c['7XW'] + c['7XY'];
  const baseDons66 = arr(Math.min(reportsDons + donsAnnee, rng * dg.plafondRevenu));
  // Excédent reportable sur 5 ans ; le report le plus ancien (7XS) non utilisé est perdu (REPDON)
  const donsReportables = Math.max(0, Math.min(c['7XS'], plafondDons) + reportsDons - c['7XS'] + donsAnnee - plafondDons);
  // Crédit égal à l'impôt français sur les revenus étrangers (CRCFA, CRDIE), imputé en dernier
  const creditRevenusEtrangers = rni > 0 ? arr((impotBrut * baseRevenusEtrangers) / rni) : 0;
  const montantsReductions = {
    dons75: arr(baseAide * d75.taux),
    chambord: arr(baseChambord * d75.taux),
    locAvantages: arr(baseLoc),
    prestationCompensatoire: arr(basePrestation * pc.taux),
    hebergement: arr((Math.min(c['7CD'], h.plafond) + Math.min(c['7CE'], h.plafond)) * h.taux),
    renteSurvie: arr(baseRenteSurvie * rs.taux),
    scolarite: arr(c['7EA'] * sc.college + c['7EC'] * sc.lycee + c['7EF'] * sc.superieur
      + (c['7EB'] * sc.college + c['7ED'] * sc.lycee + c['7EG'] * sc.superieur) / 2),
    dons66: arr(baseDons66 * dg.taux),
    revenusEtrangers: creditRevenusEtrangers,
    autres: c.autresReductions,
  };
  const detailReductions = Object.fromEntries(Object.entries(montantsReductions).map(([k, x]) => [k, reduire(x)]));
  const reductionsCalculees = somme(Object.values(montantsReductions));
  const reductions = impotApresDecote - impotRestant;
  const impotApresReductions = impotRestant;

  // 7. Crédits d'impôt, arrondis et remboursables (code M : CISYND, CIADCRE, CIGARD, CIGE, CITEC)
  const cr = p.credits;
  // Cotisations syndicales : limite de 1 % des salaires et pensions bruts de chacun, rien en frais réels (BCOS, IND_10)
  const sy = cr.syndicats;
  const limiteSyndicats = (ms) => (ms.some((m) => m.fraisReels) ? 0 : arr(sy.limiteRevenus * somme(ms.map((m) => m.brut + m.pensionsBrut))));
  const creditSyndicats = arr(sy.taux * (Math.min(c['7AC'], limiteSyndicats([membres[0]]))
    + Math.min(c['7AE'], limiteSyndicats([membres[1]])) + Math.min(c['7AG'], limiteSyndicats(membres.slice(2)))));
  // Emploi à domicile, net des aides (7DR) : majoration par enfant, membre de 65 ans et plus, ascendant APA (BADCRE)
  const e = cr.emploiDomicile;
  const premiere = c['7DQ'];
  const a65 = (naissance) => (naissance > 0 && p.revenus - naissance >= e.ageMajoration ? 1 : 0);
  const majorations = a65(c['0DA']) + (couple ? a65(c['0DB']) : 0) + c['0CF'] + c['0DJ'] + c['0DN'] + c['0CH'] / 2 + c['7DL'];
  const plafondEmploi = c['7DG'] ? e.plafondInvalidite
    : Math.min((premiere ? e.plafondPremiereAnnee : e.plafond) + e.majoration * majorations, premiere ? e.plafondMajorePremiereAnnee : e.plafondMajore);
  const creditEmploi = arr(Math.min(Math.max(0, c['7DB'] - c['7DR']), plafondEmploi) * e.taux);
  // Garde des enfants de moins de 6 ans, un seul arrondi sur le total (BRFG, RFG1)
  const g = cr.gardeEnfants;
  const creditGarde = arr((somme(['7GA', '7GB', '7GC'].map((k) => Math.min(c[k], g.plafondParEnfant)))
    + somme(['7GE', '7GF', '7GG'].map((k) => Math.min(c[k], g.plafondAlternee)))) * g.taux);
  // shortcut: plafond PPRT de 20 000 € sans les dépenses des années antérieures (V_BTPRT*), à saisir si le cas se présente.
  const creditPprt = arr(Math.min(c['7WL'], cr.pprt.plafond) * cr.pprt.taux) + arr(c['7WR'] * cr.pprt.taux);
  // Restitution du prélèvement libératoire sur 2DH, à hauteur de l'abattement assurance-vie (EPAV)
  const creditAssuranceVie = arr(abattement2DH * rc.prelevementLiberatoire);
  const credits = creditSyndicats + creditEmploi + creditGarde + creditPprt + creditAssuranceVie + c.autresCredits;
  // Plafonnement global des niches : l'avantage au-delà de 10 000 € est repris dans l'impôt (AVPLAF13A)
  const plafonnementNiches = Math.max(0, detailReductions.locAvantages + creditEmploi + creditGarde - p.plafondNiches);

  // Revenus du foyer, RCM au PFU compris (ils ne sont pas dans le RNI).
  const revenuReference = rni + basePfu + c['0XX'];
  // Revenu fiscal de référence (code M : REVKIRE = RB01 + BPCAPTAX + XHSUP + XPRIM + XPOUR + RCMIMPTN + APERP…)
  // Capitaux mobiliers : bases du PFU, plus-values au PFU, produits déjà soumis au prélèvement libératoire (2DH, 2XX, 2VM), part exonérée des impatriés (2DM)
  const rfrCapitaux = basePfu + c['2DH'] + c['2XX'] + c['2VM'] + c['2DM'];
  // Revenu imposable avec les exonérés du taux effectif (RI1RFR = RB01) ; revenus au quotient pour leur quart (QUOKIRE, TERPQ4)
  // L'abattement de 40 % sur les dividendes au barème y est réintégré (CGI art. 1417 IV)
  const rfr = arr(Math.max(0, baseTaux + abattementDividendes + quartExceptionnel + somme(membres.map((m) => m.capitalNet + m.exonere)) + rfrCapitaux + epargneRetraite));

  // 7 bis. Hauts revenus. CEHR sur le revenu de référence, revenus exceptionnels en entier (QUOKIREHR), au prorata des revenus
  // imposables en France en cas de taux effectif (CHRTEFF).
  // shortcut: sans le lissage de l'art. 223 sexies II (revenu 1,5 fois supérieur à la moyenne des deux années d'avant), qui demanderait ces deux revenus.
  const hr = p.hautsRevenus;
  const nbAdultes = couple ? 2 : 1;
  const baseCehr = rfr + c['0XX'] - quartExceptionnel;
  const cehrBrute = arr(somme(hr.tranches.map(([bas, haut, taux]) => Math.max(0, Math.min(baseCehr, haut * nbAdultes) - bas * nbAdultes) * taux)));
  const cehr = exoneresTauxEffectif > 0 && cehrBrute > 0 ? arr((cehrBrute * (baseCehr - exoneresTauxEffectif)) / baseCehr) : cehrBrute;
  // CDHR : ce qui manque pour atteindre 20 % du revenu (COTCDH − IMPCDHR). L'impôt comparé reprend certains avantages (CDHRRICI).
  const mn = hr.minimum;
  const baseCdhr = Math.max(0, rfr - c['2DM']);
  const cotisationMinimale = Math.min(arr(baseCdhr * mn.taux),
    baseCdhr < mn.finDecote * nbAdultes ? arr(Math.max(0, baseCdhr - hr.seuil * nbAdultes) * mn.tauxDecote) : Infinity);
  const impotCompare = impotApresReductions + detailReductions.revenusEtrangers + detailReductions.locAvantages + plafonnementNiches
    + pfu + prelevementPensionsCapital + creditPprt - credits + cehr
    + (couple ? mn.majorationCouple : 0) + mn.majorationPersonne * personnes;
  const cdhr = baseCdhr > hr.seuil * nbAdultes ? Math.max(0, cotisationMinimale - impotCompare) : 0;

  // 8. Impositions à taux proportionnel, crédit sur valeurs étrangères (2AB, limité à l'impôt : CIRCMAVFT),
  // hauts revenus, reprises (8TF, plafonnement), puis seuil de mise en recouvrement (avant crédits)
  const impositions = impotApresReductions + pfu + prelevementPensionsCapital;
  const creditValeursEtrangeres = Math.min(c['2AB'], impositions);
  const impotAvantCredits = impositions + plafonnementNiches + cehr + cdhr + c['8TF'];
  // Foreign income with a credit equal to the French tax: the credit also covers its share of both contributions (BCICHR, CICDHRD)
  const creditHautsRevenus = (cehr > 0 ? arr((cehr * baseRevenusEtrangers) / baseCehr) : 0) + (cdhr > 0 ? arr((cdhr * baseRevenusEtrangers) / baseCdhr) : 0);
  const totalCredits = creditValeursEtrangeres + creditHautsRevenus + credits;
  const netAvantSeuil = impotAvantCredits - totalCredits;
  // Too small to be collected (61 € before credits, 12 € after them). A refund is still reduced by the tax, however small (IRN8EA)
  const nonRecouvre = impotAvantCredits < p.seuilRecouvrement || (totalCredits > 0 && netAvantSeuil < p.seuilRecouvrementApresCredits)
    ? Math.max(0, netAvantSeuil) : 0;
  const impotNet = netAvantSeuil - nonRecouvre;

  // 9. Prélèvements déjà payés : retenues et acomptes de chaque déclarant, nets des sommes rendues, acompte de 12,8 % sur les RCM (2CK),
  // avance de janvier (8EA)
  const retenues = c['8HV'] + (couple ? c['8IV'] : 0);
  const acomptes = c['8HW'] + (couple ? c['8IW'] : 0);
  const regularisations = c['8HY'] + (couple ? c['8IY'] : 0);
  const solde = impotNet - retenues - acomptes + regularisations - c['2CK'] + c['8EA'];

  // Prélèvements sociaux sur les revenus fonciers, plus-values et rentes viagères (code M : RDRFPS, CSGCTD, MPSOL), sur l'avis mais hors impôt sur le revenu.
  // Intérêts, dividendes et assurance-vie : l'établissement payeur les prélève. Dès qu'une des cases qui le disent est remplie,
  // le reste est dû sur l'avis (RDRCM1) ; sans aucune, on suppose que tout est prélevé. 2DI ne supporte que la CSG et la CRDS.
  // La base des loyers est le revenu foncier net : 4BC s'y impute en totalité, comme sur le revenu foncier. Seuil de 61 € sur leur total.
  const ps = p.prelevementsSociaux;
  const rcmDejaPreleves = c['2BH'] + c['2CG'] + c['2DF'] + c['2DG'];
  const psBaseRcm = rcmDejaPreleves > 0 ? Math.max(0, rcmBrut + c['2DM'] - rcmDejaPreleves) : 0;
  const psBaseMobiliers = c['3VG'] + rentesFrancaises + psBaseRcm;
  const psCsgCrds = arr(foncierNet * ps.csgCrds);
  const psCsgCrdsMobiliers = arr((psBaseMobiliers + c['2DI']) * ps.csgCrdsMobiliers);
  const psSolidarite = arr((foncierNet + psBaseMobiliers) * ps.solidarite);
  // Loyers étrangers avec crédit égal à l'impôt français : le crédit couvre aussi les prélèvements sociaux (CICSG, CIPSOL)
  const psCreditEtranger = Math.min(psCsgCrds + psCsgCrdsMobiliers, arr(baseFoncierCI * ps.csgCrds)) + Math.min(psSolidarite, arr(baseFoncierCI * ps.solidarite));
  const psTotal = psCsgCrds + psCsgCrdsMobiliers + psSolidarite - psCreditEtranger;
  // Acomptes payés nets des régularisations ; sous le seuil de 61 €, ils sont rendus en entier
  const psDejaPayes = c['8HX'] - c['8HZ'] + c['8IX'] - c['8IZ'];
  const prelevementsSociaux = psTotal >= p.seuilRecouvrement ? psTotal : 0;
  const soldePs = prelevementsSociaux - psDejaPayes;
  // Case 6DE l'an prochain : CSG des seuls revenus imposés au barème, donc sans les plus-values au PFU
  const csgDeductibleSuivante = prelevementsSociaux > 0 ? arr((Math.max(0, foncierNet - baseFoncierCI) + rentesFrancaises + (opt ? c['3VG'] + psBaseRcm : 0)) * ps.csgDeductible) : 0;

  // Taux de PAS du foyer (CGI art. 204 H, BOI-IR-PAS-20-20-10), appliqué à partir de septembre suivant.
  // shortcut: « autres revenus » traités comme hors champ du PAS. L'abattement des assistants maternels (1GA…) entre dans l'assiette (TSTAUXRAS).
  // Withheld at source: gross in the base (TSTAUXRAS). Paid by instalments (royalties, other foreign income, alimony, annuities, rents):
  // net in the base (REVACOMP). Foreign income with a credit equal to the French tax stays out of both.
  // Revenus fonciers étrangers avec crédit égal à l'impôt français hors champ (RFTAUXF)
  const foncierPas = foncierNet - foncierCI;
  const pick = (list, indexes) => somme(indexes.map((i) => list[i]));
  const withheld = membres.map((m, i) => {
    const wages = repartir(m.deduction, m.salaires).map((x, j) => m.salaires[j] - x);
    const pensions = repartir(abattementsPensions[i], m.pensions).map((x, j) => m.pensions[j] - x);
    return {
      gross: pick(m.salaires, [0, 3, 4, 6, 7]) + m.assistants + pick(m.pensions, [0, 3]) + m.per,
      net: Math.max(0, pick(wages, [0, 3, 4, 6, 7])) + Math.max(0, pick(pensions, [0, 3]) + m.per),
      instalments: Math.max(0, wages[2]) + Math.max(0, wages[5]) + Math.max(0, pick(pensions, [2, 4])),
    };
  });
  const instalmentIncome = somme(withheld.map((w) => w.instalments)) + rentes + foncierPas;
  const assiettePas = somme(withheld.map((w) => w.gross)) + instalmentIncome;
  const partPas = revenuBrutGlobal > 0 ? Math.min(1, (somme(withheld.map((w) => w.net)) + instalmentIncome) / revenuBrutGlobal) : 0;
  const tauxPAS = impotApresDecote >= p.seuilRecouvrement && assiettePas > 0
    ? Math.min(80, arr(floor((arr(impotApresDecote * partPas) / assiettePas) * 10000) / 10) / 10)
    : 0;

  const tranches = p.bareme
    .filter(([bas]) => qf > bas)
    .map(([bas, haut, taux]) => {
      const montant = Math.min(qf, haut) - bas;
      return { bas, haut, taux, montant, impot: montant * taux };
    });
  // Taux marginal : sur le quotient des parts de base quand le QF est plafonné (code M : WTXMARJ).
  const baseTmi = arr(plafonne ? rni / partsBase : qf);
  const tmi = p.bareme.filter(([bas]) => baseTmi > bas).reduce((t, [, , taux]) => taux, 0) * 100;

  return {
    couple,
    membres: membres.map((m, i) => ({
      salairesBrut: m.brut, deduction: m.deduction, fraisReels: m.fraisReels,
      pensionsBrut: m.pensionsBrut + m.per, abattementPensions: abattementsPensions[i],
    })),
    salairesNets, abattementPensions, pensionsNettes, rentes, prelevementPensionsCapital, creditRevenusEtrangers, rfr,
    rcmBrut, rcmBrutBareme, abattementAVBareme, abattementDividendes, abattementAssuranceVie, fraisRcm, deficitRcmImpute, deficitRcmReportable, rcmBareme, plusValuesBareme,
    basePfu, pfu, optionRcmUtile: rcm128 + rcm75 + c['3VG'] > 0, creditValeursEtrangeres, creditHautsRevenus, creditAssuranceVie,
    foncierNet, deficitImputable, deficitReportable,
    revenuBrutGlobal, csgDeductible, pensionsAlimentaires, deductionsDiverses, epargneRetraite, chargesDeduites, rng, abattementPersonnesAgees, abattementEnfantsMaries, rni, partsBase, parts, qf,
    exoneresTauxEffectif, impotBareme, plafond, impotReference, effetPlafonnement, impotQuotient, effetTauxEffectif, impotBrut, reductionOutreMer,
    decote, impotApresDecote, reductions, reductionsCalculees, impotApresReductions,
    detailReductions, donsReportables, plafonnementNiches,
    nonRecouvre, impotAvantCredits, creditSyndicats, creditEmploi, creditGarde, creditPprt, credits,
    cehr, cdhr, nouveauxPlafondsPer, retenues, acomptes, regularisations,
    impotNet, solde, psBaseMobiliers, psBaseRcm, psCsgCrds, psCsgCrdsMobiliers, psSolidarite, psCreditEtranger, psTotal, prelevementsSociaux, psDejaPayes, soldePs, csgDeductibleSuivante, tauxPAS, tmi,
    tauxMoyen: revenuReference > 0 ? (Math.max(0, impotNet) / revenuReference) * 100 : 0,
    tranches,
  };
}

export function calculerImpot(saisie, millesime) {
  const p = PARAMETRES[millesime];
  if (!p) throw new Error(`Millésime inconnu : ${millesime}`);
  const r = calculer(saisie, p);
  // Comparaison PFU / barème pour les capitaux mobiliers : l'option 2OP vaut pour tout le foyer.
  const autre = r.optionRcmUtile ? calculer({ ...saisie, '2OP': !saisie['2OP'] }, p).impotNet : null;
  return { millesime, revenus: p.revenus, provisoire: p.provisoire, ...r, impotAutreOptionRCM: autre };
}
