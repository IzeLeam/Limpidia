import { TAX_PARAMETERS } from "./parameters";

// Arrondi à l'euro le plus proche, comme la fonction arr() du code M de la DGFiP.
// Same margins as the official program: 1335 × 0.7 must round as 934.5, not as the 934.4999… a float gives
const arr = (x) => Math.sign(x) * Math.floor(Math.abs(x) + 0.50005);
const floor = (x) => Math.floor(x + 0.000001);

export function taxPerShare(q, brackets) {
  return brackets.reduce(
    (s, [lower, upper, rate]) => (q > lower ? s + (Math.min(q, upper) - lower) * rate : s),
    0,
  );
}

const somme = (xs) => xs.reduce((s, x) => s + x, 0);

// Cases des traitements, salaires et pensions d'un membre du foyer :
// 0 = déclarant 1, 1 = déclarant 2, 2 et 3 = 1re et 2e personnes à charge (colonnes du formulaire officiel).
export function memberBoxes(i) {
  const L = "ABCD"[i];
  const G = "GHIJ"[i];
  return {
    wages: `1${L}J`,
    householdEmployers: `1${L}A`,
    childminders: `1${G}A`,
    overtime: `1${G}H`,
    tips: `1P${"BCDE"[i]}`,
    valueSharingBonus: `1${L}D`,
    increasedBonusCap: `1${L}V`,
    authorRights: `1${G}F`,
    unemployment: `1${L}P`,
    actualExpenses: `1${L}K`,
    foreignWagesWithCredit: `1${L}F`,
    foreignWages: `1${L}G`,
    pensions: `1${L}S`,
    lumpSumPensions: `1${L}T`,
    retirementPlan: `1${L}I`,
    disability: `1${L}Z`,
    alimony: `1${L}O`,
    foreignPensionsWithCredit: `1${L}L`,
    foreignPensions: `1${L}M`,
  };
}
// Rentes viagères à titre onéreux, par âge d'entrée en jouissance (et non par membre).
export const ANNUITY_BOXES = ["1AW", "1BW", "1CW", "1DW"];
export const ANNUITY_CREDIT_BOXES = ["1AR", "1BR", "1CR", "1DR"];

// Saisie indexée par les codes de cases du simulateur officiel (1AJ, 7UF…).
// Clés sans code officiel : situation (case M/O/C/D/V), residence (M/I/G), autresRevenus, autresReductions, autresCredits,
// nonImposable2025 (retraité dont l'impôt 2025 n'a pas été recouvré : LF 2027 art. 7, II).
export const DEFAULT_ANSWERS = {
  familyStatus: "C",
  residence: "M",
  "0DA": 0,
  "0DB": 0,
  "0BT": false,
  "0AL": false,
  "0AN": false,
  "0AP": false,
  "0AF": false,
  "0AW": false,
  "0AS": false,
  "0AG": false,
  "0CF": 0,
  "0CG": 0,
  "0CH": 0,
  "0CI": 0,
  "0CR": 0,
  "0DJ": 0,
  "0DN": 0,
  ...Object.fromEntries(
    [0, 1, 2, 3].flatMap((i) =>
      Object.entries(memberBoxes(i)).map(([k, code]) => [
        code,
        k === "increasedBonusCap" ? false : 0,
      ]),
    ),
  ),
  ...Object.fromEntries([...ANNUITY_BOXES, ...ANNUITY_CREDIT_BOXES].map((k) => [k, 0])),
  otherIncome: 0,
  ...Object.fromEntries(
    [
      "2DH",
      "2CH",
      "2VV",
      "2WW",
      "2XX",
      "2YY",
      "2ZZ",
      "2DC",
      "2FU",
      "2TS",
      "2GO",
      "2TR",
      "2TT",
      "2TQ",
      "2TZ",
      "2CA",
      "2AB",
      "2CK",
      "2AA",
      "2AL",
      "2AM",
      "2AN",
      "2AQ",
      "2AR",
      "2DM",
      "2VM",
      "2VN",
      "2VO",
      "2VP",
      "3VG",
    ].map((k) => [k, 0]),
  ),
  "2OP": false,
  notTaxable2025: false,
  "6DE": 0,
  "6GI": 0,
  "6GJ": 0,
  "6EL": 0,
  "6EM": 0,
  "6GP": 0,
  "6GU": 0,
  "6DG": 0,
  "6DD": 0,
  "6RS": 0,
  "6RT": 0,
  "6RU": 0,
  "6NS": 0,
  "6NT": 0,
  "6NU": 0,
  "6PS": 0,
  "6PT": 0,
  "6PU": 0,
  "6QR": false,
  ...Object.fromEntries(
    ["4BE", "4BK", "4EB", "4BA", "4BL", "4EA", "4BB", "4BC", "4BD", "0XX", "8TI"].map((k) => [
      k,
      0,
    ]),
  ),
  ...Object.fromEntries(
    [
      "7UD",
      "7UQ",
      "7UF",
      "7UH",
      "7XS",
      "7XT",
      "7XU",
      "7XW",
      "7XY",
      "7VA",
      "7VC",
      "7AC",
      "7AE",
      "7AG",
      "7DB",
      "7DR",
      "7DL",
      "7CD",
      "7CE",
      "7GA",
      "7GB",
      "7GC",
      "7GE",
      "7GF",
      "7GG",
      "7EA",
      "7EB",
      "7EC",
      "7ED",
      "7EF",
      "7EG",
      "7GZ",
      "7WN",
      "7WO",
      "7WM",
      "7WP",
      "7BK",
      "7BL",
      "7BM",
      "7BN",
      "7BO",
      "7AK",
      "7AL",
      "7AM",
      "7AN",
      "7AO",
      "7WL",
      "7WR",
    ].map((k) => [k, 0]),
  ),
  "7DQ": false,
  "7DG": false,
  otherReductions: 0,
  otherCredits: 0,
  "8HV": 0,
  "8EA": 0,
  "8HX": 0,
  "8IX": 0,
  "8HZ": 0,
  "8IZ": 0,
  ...Object.fromEntries(
    [
      "8IV",
      "8HW",
      "8IW",
      "8HY",
      "8IY",
      "8TF",
      "2BH",
      "2CG",
      "2DF",
      "2DG",
      "2DI",
      "6OS",
      "6OT",
      "6OU",
      "6QS",
      "6QT",
      "6QU",
    ].map((k) => [k, 0]),
  ),
  "6QW": false,
};

const pos = (x) => (x > 0 ? 1 : 0);

// Répartit un abattement entre les revenus d'une personne au prorata ; le dernier revenu reçoit le reste
// pour que la somme soit exacte (code M : ABTS1AJ…, APR1AS…, variables VARTMP1 et VARTMP2).
function repartir(total, amounts) {
  const tout = somme(amounts);
  let deja = 0;
  return amounts.map((x, j) => {
    const share =
      j === 0 || somme(amounts.slice(j + 1)) > 0
        ? x > 0
          ? arr((total * x) / tout)
          : 0
        : Math.max(0, total - deja);
    deja += share;
    return share;
  });
}
const b = (x) => (x ? 1 : 0);

// Nombre de parts et plafonnement du quotient familial : transcription du code M 2025
// (chap-6 règles 601000-601120 ; chap-51 règles 511350-511370 ; res-ser1 règles 111000-111070).
// Hypothèse : pas de décès du conjoint dans l'année (case 0AZ absente du modèle simplifié).
export function sharesAndCap(c, p) {
  const anneeRev = p.incomeYear;
  const AM = b(c.familyStatus === "M" || c.familyStatus === "O");
  const AC = b(c.familyStatus === "C");
  const AD = b(c.familyStatus === "D");
  const AV = b(c.familyStatus === "V");
  const single = 1 - AM;
  // Cases réservées aux couples ou aux personnes seules, comme dans le formulaire officiel.
  const BT = b(c["0BT"]) * single;
  const AL = b(c["0AL"]) * single;
  const AN = b(c["0AN"]) * single;
  const AW = b(c["0AW"]) * single;
  const AG = b(c["0AG"]) * single;
  const AP = b(c["0AP"]);
  const AF = b(c["0AF"]) * AM;
  const AS = b(c["0AS"]) * AM;
  const CF = c["0CF"];
  const CG = c["0CG"];
  const CH = c["0CH"];
  const CI = c["0CI"];
  const CR = c["0CR"];
  const DJ = c["0DJ"];
  const AGV = c["0DA"] > 0 ? anneeRev - c["0DA"] : 0;
  const AGC = c["0DB"] > 0 ? anneeRev - c["0DB"] : 0;
  const LIM = p.ages.veterans;

  const EAC = CF + DJ;
  const PAC = EAC + CR;
  const NSM = 1 + AM + AV * Math.min(EAC + CH + CR, 1);
  const NPA = PAC - 0.5 * Math.min(PAC, 2);
  const NIN = (AP + AF + CG + CR) * 0.5;
  const NCC = AS * AM * (1 - pos(AP + AF)) * 0.5 * pos(Math.max(AGV + 1 - LIM, AGC + 1 - LIM));
  const NPS = pos(PAC) * BT * pos(2 - NSM) * 0.5;
  const W74 = AW * (AGV - LIM >= 0 ? 1 : 0);
  const NSA =
    (1 - pos(PAC + CH)) *
    Math.min(AG + AL * (1 - AN) * (1 - W74) + AW * pos(Math.max(AGV + 1 - LIM, AGC + 1 - LIM)), 1) *
    (1 - AP) *
    pos(2 - NSM) *
    0.5;

  // Situation de famille codée (SFUTILE), utile ici pour les seuls compléments sans personne à charge.
  const BOOL_V = AV * (1 - pos(PAC + CH) + pos(PAC + CH) * (3 - b(EAC + CH === 0)));
  const CDV = pos(BOOL_V + AC + AD);
  const sansPac = 1 - pos(PAC + CH);
  const SFCD1 =
    (15 * AN * (1 - AP) * (1 - AG) * (1 - W74) +
      2 * AP * (1 - AL) +
      14 * AG * (1 - AP) * (1 - W74) +
      7 * W74 * (1 - AP)) *
    (1 - AL) *
    CDV *
    sansPac;
  const SFL =
    AL *
    CDV *
    sansPac *
    (2 * AP +
      9 * (1 - W74) * (1 - AP) * (1 - AG) * (1 - AN) +
      7 * W74 * (1 - AP) +
      15 * AN * (1 - W74) * (1 - AG) * (1 - AP) +
      14 * AG * (1 - W74) * (1 - AP));
  const SFM =
    AM *
    (AP * (2 - AF) +
      3 * (1 - AP) * AF +
      4 * (1 - AP) * (1 - AF) * AS * pos(b(AGV - LIM >= 0) + b(AGC - LIM >= 0)));
  const SFCD2 =
    pos(PAC + CH) *
    pos(AC + AD + b(BOOL_V === 2)) *
    (AP * (10 * BT * (1 - AV) + 2 * AV + 2 * (1 - AV) * (1 - BT)) + (1 - AP) * 11 * BT * (1 - AV));
  const SFV1 = 2 * AP * b(BOOL_V === 3);
  const SF = SFM + SFCD1 + SFCD2 + SFV1 + SFL;
  const NSA2 =
    Math.min(sansPac * (b(SF === 14) + b(SF === 7) + b(SF === 15) * (1 - pos(NIN))), 1) * 0.5;

  // Résidence alternée : quarts de part
  const others = CF + CR + DJ;
  const NBQAR1 =
    b(others === 0) * (0.5 * (CH - 2) * pos(CH - 2) + 0.25 * pos(CH) + 0.25 * pos(CH - 1));
  const NBQAR2 = b(others === 1) * (0.5 * (CH - 1) * pos(CH - 1) + 0.25 * pos(CH));
  const NBQAR3 = b(others >= 2) * 0.5 * CH;
  const NBQAR4 = 0.25 * CI;
  const BOOL_0BT = BT * pos(AC + AD);
  const NBQART = BOOL_0BT * b(others === 0) * (0.25 * b(CH === 1) + 0.5 * b(CH >= 2));
  const NBQAR = NBQAR1 + NBQAR2 + NBQAR3 + NBQAR4 + NBQART;

  const shares = NSM + NPA + NIN + NPS + NSA + NCC + NBQAR;
  const baseShares = 1 + AM;

  // Plafonnement
  const D = p.halfShareCap;
  const COMP = p.singleParentCap;
  const VAR0BT = BT * (1 - AV);
  const NBMIQAR =
    (1 - VAR0BT) *
    (b(others === 0) * (2 * (CH - 2) * pos(CH - 2) + pos(CH) + pos(CH - 1)) +
      b(others === 1) * (2 * (CH - 1) * pos(CH - 1) + pos(CH)) +
      b(others >= 2) * 2 * CH);
  const NB0BTMIQAR = VAR0BT * b(others === 0) * 2 * (CH - 2) * pos(CH - 2);
  const NB0BT2MIQAR = VAR0BT * b(others === 0) * (pos(CH) + pos(CH - 1));
  const NB0BTQAR =
    VAR0BT * (b(others === 1) * (2 * (CH - 1) * pos(CH - 1) + pos(CH)) + b(others >= 2) * 2 * CH);
  const PLAQAR = arr((D / 2) * (NBMIQAR + NB0BTMIQAR + NB0BTQAR + CI) + (COMP / 2) * NB0BT2MIQAR);
  const PLAFCDPART = AL * p.halfShareCapBoxL;
  const PLANT =
    PLAQAR +
    D * 2 * (shares - NBQAR - 1 - AM) -
    (2 * D - COMP) * 2 * NPS * (AC + AD + AV * (1 - BT)) * Math.min(1, EAC) -
    (D - PLAFCDPART) * (1 - AM) * 2 * NSA * (1 - W74) * (1 - AG);
  const PLACOMP =
    p.widowTopUp * pos(AV * (CF + DJ + CH + CR)) +
    2 * p.disabilityTopUp * Math.max(0, NIN + NSA2 + NCC) +
    arr((p.disabilityTopUp / 2) * CI);

  return { shares, baseShares, cap: PLANT, complement: PLACOMP, AGV, AGC, AP, AF, AM };
}

// Ordre suivi (code M 2025, chap-4 / chap-51 / chap-52) : revenus catégoriels → revenu imposable arrondi
// → barème et plafonnement du QF → décote → réductions → impositions proportionnelles (PFU)
// → seuil de recouvrement → crédits → prélèvements déjà payés.
function calculer(answers, p) {
  const c = { ...DEFAULT_ANSWERS, ...answers };
  const couple = c.familyStatus === "M" || c.familyStatus === "O";

  // 1. Traitements, salaires, pensions et rentes (code M : chap-81, chap-88).
  const { rate: tAbat, min, max } = p.allowance;
  const abattre = (x) => (x > 0 ? Math.max(Math.min(x, min), Math.min(max, arr(x * tAbat))) : 0);
  const lim = p.wages;
  const members = [0, 1, 2, 3].map((i) => {
    const code = memberBoxes(i);
    const v = (k) => (i === 1 && !couple ? 0 : c[code[k]]);
    // Heures supplémentaires et prime de partage : seule la part au-delà de l'exonération est imposable (COD1GHRET, COD1ADRET).
    const heuresSupExo = Math.min(lim.exemptOvertime, v("overtime"));
    const ppvExo = Math.min(
      lim.exemptValueSharingBonus * (1 + b(v("increasedBonusCap"))),
      v("valueSharingBonus"),
    );
    // Ordre du code M (TSBNV, ABTS1AJ…) : il décide quel revenu reçoit l'arrondi de la répartition.
    const wages = [
      v("wages"),
      v("foreignWagesWithCredit"),
      v("foreignWages"),
      v("unemployment"),
      v("householdEmployers"),
      v("authorRights"),
      v("overtime") - heuresSupExo,
      v("valueSharingBonus") - ppvExo,
    ];
    const gross = somme(wages);
    // Abattement de 10 % ou frais réels s'ils sont supérieurs (10MINS, FRD, REP10)
    const dixPourcent = abattre(gross);
    const frais = v("actualExpenses") > dixPourcent ? v("actualExpenses") : 0;
    const deduction = Math.max(dixPourcent, frais);
    // Part exonérée retenue dans le revenu fiscal de référence, nette de sa quote-part d'abattement (chap-87 : XHSUP, XPRIM, XPOUR)
    const brutX = gross + heuresSupExo + ppvExo + v("tips");
    const dixX = abattre(brutX);
    const forfaitX = dixX >= v("actualExpenses");
    const netX = brutX - (forfaitX ? dixX : frais);
    const partExo = (x) =>
      !forfaitX ? x : netX > 0 ? arr(floor(netX * 100 * (x / brutX)) / 100) : 0;
    const pensions = [
      v("pensions"),
      v("foreignPensionsWithCredit"),
      v("foreignPensions"),
      v("disability"),
      v("alimony"),
    ];
    const capital = v("lumpSumPensions");
    return {
      gross,
      deduction,
      actualExpenses: frais > 0,
      wages,
      pensions,
      grossPensions: somme(pensions),
      retirementPensions: pensions[0] + pensions[1] + pensions[2],
      retirementPlan: v("retirementPlan"),
      capitalNet: capital - arr(capital * p.pensions.rate),
      exonere: partExo(heuresSupExo) + partExo(ppvExo) + partExo(v("tips")),
      netActivite: brutX - deduction, // PERPSALN
      childminders: v("childminders"),
    };
  });
  const netWages = somme(members.map((m) => m.gross - m.deduction));

  // Pensions : 10 % avec un minimum par pensionné, plafond par foyer réparti entre pensionnés (APB, PL_PB, ABPR)
  const pp = p.pensions;
  const apb = members.map((m) =>
    m.grossPensions > 0
      ? Math.max(Math.min(pp.min, m.grossPensions), arr(m.grossPensions * pp.rate))
      : 0,
  );
  const auMinimum = members.map(
    (m) => Math.min(pp.min, m.grossPensions) >= arr(m.grossPensions * pp.rate),
  );
  let pensionCap = pp.cap;
  if (pp.retirementPensionCap && !c.notTaxable2025) {
    // shortcut: sous-plafond de la LF 2027 (art. 7) appliqué à la part des retraites dans l'abattement de chacun ; à revoir avec le code M 2026.
    const retirementPensions = somme(
      members.map((m, i) =>
        m.grossPensions > 0 ? (apb[i] * m.retirementPensions) / m.grossPensions : 0,
      ),
    );
    pensionCap = arr(
      Math.min(
        pp.cap,
        somme(apb) - retirementPensions + Math.min(retirementPensions, pp.retirementPensionCap),
      ),
    );
  }
  const totalPensions = Math.min(somme(apb), pensionCap);
  const reliquat = Math.max(0, arr(pensionCap - somme(apb.filter((_, i) => auMinimum[i]))));
  const aRepartir = somme(apb.filter((_, i) => !auMinimum[i]));
  let dejaPensions = 0;
  const pensionAllowances = apb.map((a, i) => {
    const suivants = members.slice(i + 1).some((m) => m.grossPensions > 0);
    const share =
      i === 0 || suivants
        ? arr(auMinimum[i] ? a : Math.min(a, aRepartir > 0 ? (reliquat * a) / aRepartir : 0))
        : Math.max(0, totalPensions - dejaPensions);
    dejaPensions += share;
    return share;
  });
  const pensionAllowance = somme(pensionAllowances);
  // Les pensions en capital d'un PER (1AI…) s'ajoutent sans abattement (PRNNV).
  const netPensions = somme(
    members.map((m, i) => m.grossPensions - pensionAllowances[i] + m.retirementPlan),
  );

  // Rentes viagères à titre onéreux : fraction imposable selon l'âge d'entrée en jouissance (RVTOT)
  const rentesFrancaises = somme(ANNUITY_BOXES.map((k, j) => arr(c[k] * p.lifeAnnuities[j])));
  const annuities =
    rentesFrancaises + somme(ANNUITY_CREDIT_BOXES.map((k, j) => arr(c[k] * p.lifeAnnuities[j])));

  // Pensions en capital (1AT…) : 7,5 % après abattement de 10 %, personnes à charge ensemble (IPCAPTAXV, C, P)
  const tc = p.lumpSumPensions;
  const lumpSumPensionTax =
    arr(members[0].capitalNet * tc) +
    arr(members[1].capitalNet * tc) +
    arr((members[2].capitalNet + members[3].capitalNet) * tc);

  // Base du crédit égal à l'impôt français (1AF…, 1AL…), nette de la quote-part d'abattement (REGCIAUTO).
  // shortcut: suppose la case 8TK remplie du même total, comme l'exige la notice ; sans elle, le code M n'accorde rien.
  // shortcut: ignore l'imputation d'un déficit de frais réels sur ces pensions (PRNDEF1AL).
  const salairesCI = somme(members.map((m) => m.wages[1] - repartir(m.deduction, m.wages)[1]));
  const pensionsCI = somme(
    members.map((m, i) => m.pensions[1] - repartir(pensionAllowances[i], m.pensions)[1]),
  );
  const baseSalairesPensionsCI = salairesCI >= 0 ? Math.max(0, salairesCI + pensionsCI) : 0;

  // Capitaux mobiliers (code M chap-82). Sans l'option 2OP : PFU de 12,8 % (7,5 % pour 2VV, 2VO) ; avec : barème pour tout le foyer.
  const opt = Boolean(c["2OP"]);
  const rc = p.investmentIncome;
  // Abattement assurance-vie de plus de 8 ans, imputé dans l'ordre 2CH, 2DH, 2VV, 2WW (ABT2CH, ABT2DH, ABT2VV, RNABT2WW)
  let abattementAVRestant = rc.lifeInsuranceAllowance * (couple ? 2 : 1);
  const abattreAV = (x) => {
    const a = Math.min(x, abattementAVRestant);
    abattementAVRestant -= a;
    return x - a;
  };
  const net2CH = abattreAV(c["2CH"]);
  const abattement2DH = c["2DH"] - abattreAV(c["2DH"]);
  const net2VV = abattreAV(c["2VV"]);
  const net2WW = abattreAV(c["2WW"]);
  const lifeInsuranceAllowance = rc.lifeInsuranceAllowance * (couple ? 2 : 1) - abattementAVRestant;
  // Toujours au barème : assurance-vie, versements avant le 27.9.2017, hors prélèvement libératoire (RCMBAR)
  const rcmToujoursBareme = net2CH + c["2YY"] + c["2VN"];
  const rcm128 =
    c["2DC"] +
    c["2FU"] +
    c["2TS"] +
    c["2TR"] +
    c["2TT"] +
    arr(c["2GO"] * rc.privilegedRegimeFactor) +
    net2WW +
    c["2ZZ"] +
    c["2VP"] +
    c["2TQ"] +
    c["2TZ"];
  const rcm75 = net2VV + c["2VO"];
  const grossInvestmentIncome =
    c["2DC"] +
    c["2FU"] +
    c["2TS"] +
    c["2GO"] +
    c["2TR"] +
    c["2TT"] +
    c["2TQ"] +
    c["2TZ"] +
    c["2CH"] +
    c["2VV"] +
    c["2WW"] +
    c["2YY"] +
    c["2ZZ"] +
    c["2VN"] +
    c["2VO"] +
    c["2VP"];
  const dividendAllowance = opt
    ? arr(c["2DC"] * rc.dividendAllowance) + arr(c["2FU"] * rc.dividendAllowance)
    : 0;
  // Avec l'option seulement : frais (2CA) puis déficits antérieurs, du plus ancien au plus récent (RCMFR, REPRCM).
  // Le déficit de plus de six ans (2AA) non imputé est perdu ; des frais supérieurs aux revenus forment un déficit reportable (DEFRCMN).
  const rcmNetOption = rcmToujoursBareme + rcm128 + rcm75 - dividendAllowance;
  const investmentExpenses = opt ? Math.min(c["2CA"], rcmNetOption) : 0;
  let rcmImposable = opt ? rcmNetOption - investmentExpenses : rcmToujoursBareme;
  let investmentLossUsed = 0;
  let investmentLossCarriedForward = opt ? c["2CA"] - investmentExpenses : 0;
  ["2AA", "2AL", "2AM", "2AN", "2AQ", "2AR"].forEach((k, i) => {
    const imp = opt ? Math.min(c[k], rcmImposable) : 0;
    rcmImposable -= imp;
    investmentLossUsed += imp;
    if (i > 0) investmentLossCarriedForward += c[k] - imp;
  });
  const investmentIncomeAtScale = arr(rcmImposable);
  // Pour le relevé : montant brut au barème et part de l'abattement assurance-vie qui s'y rapporte
  const lifeInsuranceAllowanceAtScale = opt
    ? lifeInsuranceAllowance - abattement2DH
    : c["2CH"] - net2CH;
  const grossInvestmentIncomeAtScale =
    investmentIncomeAtScale +
    lifeInsuranceAllowanceAtScale +
    dividendAllowance +
    investmentExpenses +
    investmentLossUsed;
  // Plus-values de cession (3VG, nettes des moins-values) : PFU, ou barème avec l'option (BTPM3VG)
  const capitalGainsAtScale = opt ? c["3VG"] : 0;
  const baseRcm128 = opt ? 0 : arr(rcm128); // RCMIMPTN
  const baseRcm75 = opt ? 0 : rcm75; // RCMIMPTR
  const flatTaxBase = opt ? 0 : baseRcm128 + baseRcm75 + c["3VG"];
  // Un seul arrondi sur l'ensemble des impositions proportionnelles (ITP)
  const flatTax = opt
    ? 0
    : arr((baseRcm128 + c["3VG"]) * rc.flatTax + baseRcm75 * rc.lifeInsuranceFlatTax);

  // Revenus fonciers (code M chap-83). Micro-foncier : recettes 4BE abattues de 30 % (RMF). Réel, résultats de la déclaration 2044 :
  // 4BA diminué de 4BB, puis de 4BC (l'excédent de 4BC s'impute sur le revenu global : DRCF), puis des déficits antérieurs 4BD (RFCG).
  const f = p.rental;
  const microNet = c["4BE"] - arr(c["4BE"] * f.microAllowance);
  const anterieursMicro = Math.min(c["4BD"], microNet); // D4BD4BE
  const apres4BB = Math.max(0, c["4BA"] - c["4BB"]);
  const deductibleRentalLoss = Math.max(0, c["4BC"] - apres4BB);
  const apres4BC = Math.max(0, apres4BB - c["4BC"]);
  const anterieursReel = Math.min(c["4BD"], apres4BC);
  const reelNet = apres4BC - anterieursReel;
  const netRentalIncome = microNet - anterieursMicro + reelNet;
  // Déficits restant à reporter, avant expiration des plus anciens : 4BB non absorbé et 4BD non imputé
  const rentalLossCarriedForward =
    Math.max(0, c["4BB"] - c["4BA"]) + c["4BD"] - (c["4BE"] > 0 ? anterieursMicro : anterieursReel);
  // Part de source étrangère avec crédit égal à l'impôt français : nette d'abattement pour le crédit (REGCIAUTO, 8SGAUTO),
  // et aussi des déficits antérieurs pour le prélèvement à la source (R4BK, R4BL)
  const baseFoncierCI = c["4BK"] - arr(c["4BK"] * f.microAllowance) + c["4BL"];
  const foncierCI =
    (microNet > anterieursMicro
      ? Math.max(
          0,
          arr(
            c["4BK"] - arr(c["4BK"] * f.microAllowance) - (anterieursMicro * c["4BK"]) / c["4BE"],
          ),
        )
      : 0) + (reelNet > 0 ? arr(c["4BL"] - (c["4BL"] * anterieursReel) / c["4BA"]) : 0);
  const baseRevenusEtrangers = baseSalairesPensionsCI + baseFoncierCI;
  // Revenus exonérés retenus pour le taux effectif : 4EB après abattement de 30 % (RMFTEF), 4EA, 8TI
  const microExonere =
    c["4EB"] > 0
      ? c["4BE"] + c["4EB"] - arr((c["4BE"] + c["4EB"]) * f.microAllowance) - microNet
      : 0;
  const exemptIncomeForRate = c["8TI"] + c["4EA"] + microExonere;

  // 2. Revenu net global, abattements spéciaux, revenu net imposable arrondi (code M : chap-7 RI1, ABTPA, ABTMA)
  const grossIncome =
    netWages +
    netPensions +
    annuities +
    c.otherIncome +
    investmentIncomeAtScale +
    capitalGainsAtScale +
    netRentalIncome;
  // Charges déductibles, imputées dans l'ordre du code M dans la limite du revenu restant (RBG2, RBL1, RPALE, RPALP, RDDIV, RD6DG, APERP)
  const rbg1 = grossIncome - deductibleRentalLoss;
  let resteRevenu = Math.max(0, rbg1);
  const imputer = (x) => {
    const d = Math.min(x, resteRevenu);
    resteRevenu -= d;
    return d;
  };
  // CSG des placements déjà prélevée par la banque : déductible la même année si ces revenus sont au barème (DDCSG).
  const dejaPreleveAvecCsg = opt
    ? Math.min(c["2BH"] + c["2DF"], grossInvestmentIncome + c["2DM"] - c["2GO"] - c["2TQ"])
    : Math.min(c["2DF"], c["2CH"] + c["2YY"] + c["2VN"]);
  const deductibleCsg = imputer(c["6DE"] + arr(dejaPreleveAvecCsg * p.socialLevies.deductibleCsg));
  const maj = p.pre2006AlimonyFactor;
  const plafondEnfant = p.marriedChildAllowance;
  const pensionsEnfantsMajeurs =
    Math.min(arr(c["6GI"] * maj), plafondEnfant) +
    Math.min(arr(c["6GJ"] * maj), plafondEnfant) +
    Math.min(c["6EL"], plafondEnfant) +
    Math.min(c["6EM"], plafondEnfant);
  const alimonyPaid = imputer(pensionsEnfantsMajeurs) + imputer(arr(c["6GP"] * maj) + c["6GU"]);
  const otherDeductions = imputer(c["6DD"]) + imputer(c["6DG"]);
  // Épargne retraite : cotisations dans la limite du plafond de l'avis (6PS…), plafond du conjoint mutualisable (6QR).
  // Plafond ouvert par les revenus de l'année, moins l'épargne déjà déduite ailleurs (6OS, 6QS…) : il sert l'an prochain (PERPPLAFV),
  // ou dès cette année, multiplié par 4, aux personnes qui viennent de s'installer en France (6QW : PERPPLAFIMPV).
  const er = p.retirementSavings;
  const nextRetirementCaps = [
    ["6OS", "6QS"],
    ["6OT", "6QT"],
    ["6OU", "6QU"],
  ].map(([a, d], i) =>
    Math.max(
      0,
      Math.max(er.min, Math.min(er.max, arr(Math.max(0, members[i].netActivite) * er.rate))) -
        c[a] -
        c[d],
    ),
  );
  const dependants = c["0CF"] + c["0CH"] + c["0CR"] + c["0DJ"] + c["0DN"];
  // A dependant only gets the newcomer ceiling when they are the only one (PERP_BOOL)
  const newcomerCeiling = (i) =>
    i < 2 || (dependants === 1 && members[3].gross === 0)
      ? nextRetirementCaps[i] * er.newcomers
      : 0;
  const plafondsPer = ["6PS", "6PT", "6PU"].map((k, i) => (c["6QW"] ? newcomerCeiling(i) : c[k]));
  const cotV = c["6RS"] + c["6NS"];
  const cotC = couple ? c["6RT"] + c["6NT"] : 0;
  const plafV = plafondsPer[0];
  const plafC = couple ? plafondsPer[1] : 0;
  const mutualise = couple && c["6QR"];
  const perV =
    mutualise && cotV > plafV && plafC > cotC
      ? Math.min(cotV, plafV + plafC - cotC)
      : Math.min(cotV, plafV);
  const perC =
    mutualise && cotC > plafC && plafV > cotV
      ? Math.min(cotC, plafC + plafV - cotV)
      : Math.min(cotC, plafC);
  const perP = Math.min(c["6RU"] + c["6NU"], plafondsPer[2]);
  const retirementSavings = imputer(perV) + imputer(perC) + imputer(perP);
  const deductedCharges = deductibleCsg + alimonyPaid + otherDeductions + retirementSavings;
  const netGlobalIncome = arr(Math.max(0, rbg1 - deductedCharges));
  const q = sharesAndCap(c, p);
  const pa = p.seniorAllowance;
  const age = p.ages.seniors;
  const NDA =
    Math.min(Math.max(q.AGV + 1 - age, q.AP), 1) +
    Math.min(Math.max(q.AGC * q.AM + 1 - age, q.AF * q.AM), 1);
  const NAB =
    b(netGlobalIncome <= pa.singleAllowanceIncome) + b(netGlobalIncome <= pa.doubleAllowanceIncome);
  const seniorAllowance = NDA * NAB * pa.amount;
  const marriedChildrenAllowance = c["0DN"] * p.marriedChildAllowance;
  const taxableIncome = Math.max(0, netGlobalIncome - seniorAllowance - marriedChildrenAllowance);

  // 3-4. Parts, barème et plafonnement du quotient familial (code M : IS011, IS021, IN01 = max(IS011, IS021 - PLA)),
  // sur le revenu imposable augmenté des revenus exonérés retenus pour le taux effectif (RB01).
  const { shares, baseShares } = q;
  const cap = q.cap + q.complement;
  const impotPlafonne = (revenu) => {
    const brackets = arr(taxPerShare(arr(revenu) / shares, p.brackets) * shares);
    const referenceBrut = arr(taxPerShare(arr(revenu) / baseShares, p.brackets) * baseShares);
    return { brackets, referenceBrut, gross: Math.max(brackets, referenceBrut - cap) };
  };
  // shortcut: taux effectif par simple ajout des exonérés au revenu imposable ; le code M recalcule tout le revenu (chap-teff), ce qui diffère si un abattement dépend du revenu.
  const baseTaux = taxableIncome + exemptIncomeForRate;
  const normal = impotPlafonne(baseTaux);
  const incomePerShare = baseTaux / shares;
  const scaleTax = normal.brackets;
  const uncappedReferenceTax = normal.referenceBrut - cap;
  const capEffect = normal.gross - scaleTax;
  // Indicateur de plafonnement pour le taux marginal : sans les compléments (code M : PLAFQF)
  const plafonne = normal.referenceBrut - q.cap > scaleTax;
  // Revenus exceptionnels au quotient 4 : 4 × (impôt sur le revenu augmenté du quart − impôt sur le revenu) (RPQ4, IQUOTOT1, IPQ41)
  const quartExceptionnel = Math.floor(c["0XX"] / 4);
  const exceptionalIncomeTax =
    c["0XX"] > 0 ? arr(4 * (impotPlafonne(baseTaux + quartExceptionnel).gross - normal.gross)) : 0;
  // Taux effectif : impôt ramené au prorata du revenu réellement imposable (ID11)
  const impotAvantTauxEffectif = normal.gross + exceptionalIncomeTax;
  const grossTax =
    exemptIncomeForRate > 0
      ? arr((impotAvantTauxEffectif * arr(taxableIncome + c["0XX"])) / arr(baseTaux + c["0XX"]))
      : impotAvantTauxEffectif;
  const effectiveRateEffect = impotAvantTauxEffectif - grossTax;

  // 4 bis. Réduction outre-mer, sur l'impôt après plafonnement (code M : ABADON1, IDOM11)
  const om = p.overseas[c.residence];
  const overseasReduction = om ? arr(Math.min(grossTax * om.rate, om.cap)) : 0;
  const impotDom = grossTax - overseasReduction;

  // 5. Décote, arrondie, sans seuil explicite (code M : DEC11)
  const forfait = p.lowIncomeDiscount[couple ? "couple" : "single"];
  const lowIncomeDiscount = Math.min(
    impotDom,
    Math.max(0, arr(forfait - p.lowIncomeDiscount.rate * impotDom)),
  );
  const taxAfterDiscount = impotDom - lowIncomeDiscount;

  // 6. Réductions d'impôt, imputées dans l'ordre du code M, chacune dans la limite de l'impôt restant (RREPA, RLOCANAH… RDONS, CRDIE).
  // Elles ne sont pas remboursables (IAD11 = IDOM11 - DEC11 - réductions).
  const r = p.reductions;
  let impotRestant = taxAfterDiscount;
  const reduire = (x) => {
    const y = Math.min(x, impotRestant);
    impotRestant -= y;
    return y;
  };
  // Dons à 75 % (BAALIM) ; l'excédent rejoint les dons à 66 % (EXCEDANTA…).
  const d75 = p.donations75;
  const donsAide = c["7UD"] + c["7VA"];
  const baseAide =
    d75.chambord === undefined
      ? Math.min(d75.yearEndCap, Math.min(donsAide, d75.cap) + Math.min(c["7UQ"], d75.yearEndCap))
      : Math.min(donsAide, d75.cap);
  const baseChambord = d75.chambord === undefined ? 0 : Math.min(c["7UQ"], d75.chambord);
  const excedent75 = donsAide + c["7UQ"] - baseAide - baseChambord;
  // Loc'Avantages : somme des loyers × taux de la case, arrondie (RLOCANA)
  const baseLoc = somme(Object.entries(r.rentalScheme).map(([k, rate]) => c[k] * rate));
  // Prestation compensatoire : report 7WP, sinon versements de l'année proratisés si le total décidé dépasse 30 500 € (BPRESCOMP)
  const pc = r.compensatoryAllowance;
  const [verse, decide, capital] = [c["7WN"], c["7WO"], c["7WM"]];
  const basePrestation =
    c["7WP"] > 0
      ? c["7WP"]
      : arr(
          capital > 0
            ? verse === capital
              ? decide <= pc.cap
                ? capital
                : arr((pc.cap * capital) / decide)
              : capital > verse
                ? decide <= pc.cap
                  ? verse
                  : arr(pc.cap * (capital / decide) * (verse / capital))
                : 0
            : verse === decide
              ? Math.min(pc.cap, verse)
              : decide > verse
                ? decide <= pc.cap
                  ? verse
                  : (pc.cap * verse) / decide
                : 0,
        );
  const h = r.nursingHome;
  const rs = r.survivorAnnuity;
  const baseRenteSurvie = Math.min(
    c["7GZ"],
    rs.cap + rs.increase * (c["0CF"] + c["0DJ"] + c["0DN"]) + rs.sharedCustodyIncrease * c["0CH"],
  );
  const sc = r.schooling;
  // Dons à 66 % : reports des 5 années précédentes d'abord, plafond de 20 % du revenu imposable après charges (REVDON = RBL1, BONS)
  const dg = r.publicInterestDonations;
  const plafondDons = arr(netGlobalIncome * dg.incomeShareCap);
  const donsAnnee = c["7UF"] + Math.min(c["7UH"], dg.politicalPartyCap) + c["7VC"] + excedent75;
  const reportsDons = c["7XS"] + c["7XT"] + c["7XU"] + c["7XW"] + c["7XY"];
  const baseDons66 = arr(Math.min(reportsDons + donsAnnee, netGlobalIncome * dg.incomeShareCap));
  // Excédent reportable sur 5 ans ; le report le plus ancien (7XS) non utilisé est perdu (REPDON)
  const donationsCarriedForward = Math.max(
    0,
    Math.min(c["7XS"], plafondDons) + reportsDons - c["7XS"] + donsAnnee - plafondDons,
  );
  // Crédit égal à l'impôt français sur les revenus étrangers (CRCFA, CRDIE), imputé en dernier
  const foreignIncomeCredit =
    taxableIncome > 0 ? arr((grossTax * baseRevenusEtrangers) / taxableIncome) : 0;
  const montantsReductions = {
    donations75: arr(baseAide * d75.rate),
    chambord: arr(baseChambord * d75.rate),
    rentalScheme: arr(baseLoc),
    compensatoryAllowance: arr(basePrestation * pc.rate),
    nursingHome: arr((Math.min(c["7CD"], h.cap) + Math.min(c["7CE"], h.cap)) * h.rate),
    survivorAnnuity: arr(baseRenteSurvie * rs.rate),
    schooling: arr(
      c["7EA"] * sc.middleSchool +
        c["7EC"] * sc.highSchool +
        c["7EF"] * sc.higherEducation +
        (c["7EB"] * sc.middleSchool + c["7ED"] * sc.highSchool + c["7EG"] * sc.higherEducation) / 2,
    ),
    donations66: arr(baseDons66 * dg.rate),
    revenusEtrangers: foreignIncomeCredit,
    others: c.otherReductions,
  };
  const reductionBreakdown = Object.fromEntries(
    Object.entries(montantsReductions).map(([k, x]) => [k, reduire(x)]),
  );
  const computedReductions = somme(Object.values(montantsReductions));
  const reductions = taxAfterDiscount - impotRestant;
  const taxAfterReductions = impotRestant;

  // 7. Crédits d'impôt, arrondis et remboursables (code M : CISYND, CIADCRE, CIGARD, CIGE, CITEC)
  const cr = p.credits;
  // Cotisations syndicales : limite de 1 % des salaires et pensions bruts de chacun, rien en frais réels (BCOS, IND_10)
  const sy = cr.unionDues;
  const limiteSyndicats = (ms) =>
    ms.some((m) => m.actualExpenses)
      ? 0
      : arr(sy.incomeLimit * somme(ms.map((m) => m.gross + m.grossPensions)));
  const unionDuesCredit = arr(
    sy.rate *
      (Math.min(c["7AC"], limiteSyndicats([members[0]])) +
        Math.min(c["7AE"], limiteSyndicats([members[1]])) +
        Math.min(c["7AG"], limiteSyndicats(members.slice(2)))),
  );
  // Emploi à domicile, net des aides (7DR) : majoration par enfant, membre de 65 ans et plus, ascendant APA (BADCRE)
  const e = cr.homeHelp;
  const premiere = c["7DQ"];
  const a65 = (birthYear) => (birthYear > 0 && p.incomeYear - birthYear >= e.increaseAge ? 1 : 0);
  const majorations =
    a65(c["0DA"]) +
    (couple ? a65(c["0DB"]) : 0) +
    c["0CF"] +
    c["0DJ"] +
    c["0DN"] +
    c["0CH"] / 2 +
    c["7DL"];
  const plafondEmploi = c["7DG"]
    ? e.disabilityCap
    : Math.min(
        (premiere ? e.firstYearCap : e.cap) + e.increase * majorations,
        premiere ? e.firstYearIncreasedCap : e.increasedCap,
      );
  const homeHelpCredit = arr(Math.min(Math.max(0, c["7DB"] - c["7DR"]), plafondEmploi) * e.rate);
  // Garde des enfants de moins de 6 ans, un seul arrondi sur le total (BRFG, RFG1)
  const g = cr.childcare;
  const childcareCredit = arr(
    (somme(["7GA", "7GB", "7GC"].map((k) => Math.min(c[k], g.perChildCap))) +
      somme(["7GE", "7GF", "7GG"].map((k) => Math.min(c[k], g.sharedCustodyCap)))) *
      g.rate,
  );
  // shortcut: plafond PPRT de 20 000 € sans les dépenses des années antérieures (V_BTPRT*), à saisir si le cas se présente.
  const riskPreventionCredit =
    arr(Math.min(c["7WL"], cr.riskPrevention.cap) * cr.riskPrevention.rate) +
    arr(c["7WR"] * cr.riskPrevention.rate);
  // Restitution du prélèvement libératoire sur 2DH, à hauteur de l'abattement assurance-vie (EPAV)
  const lifeInsuranceCredit = arr(abattement2DH * rc.prepaidLevy);
  const credits =
    unionDuesCredit +
    homeHelpCredit +
    childcareCredit +
    riskPreventionCredit +
    lifeInsuranceCredit +
    c.otherCredits;
  // Plafonnement global des niches : l'avantage au-delà de 10 000 € est repris dans l'impôt (AVPLAF13A)
  const taxBreaksClawback = Math.max(
    0,
    reductionBreakdown.rentalScheme + homeHelpCredit + childcareCredit - p.taxBreaksCap,
  );

  // Revenus du foyer, RCM au PFU compris (ils ne sont pas dans le RNI).
  const revenuReference = taxableIncome + flatTaxBase + c["0XX"];
  // Revenu fiscal de référence (code M : REVKIRE = RB01 + BPCAPTAX + XHSUP + XPRIM + XPOUR + RCMIMPTN + APERP…)
  // Capitaux mobiliers : bases du PFU, plus-values au PFU, produits déjà soumis au prélèvement libératoire (2DH, 2XX, 2VM), part exonérée des impatriés (2DM)
  const rfrCapitaux = flatTaxBase + c["2DH"] + c["2XX"] + c["2VM"] + c["2DM"];
  // Revenu imposable avec les exonérés du taux effectif (RI1RFR = RB01) ; revenus au quotient pour leur quart (QUOKIRE, TERPQ4)
  // L'abattement de 40 % sur les dividendes au barème y est réintégré (CGI art. 1417 IV)
  const referenceIncome = arr(
    Math.max(
      0,
      baseTaux +
        dividendAllowance +
        quartExceptionnel +
        somme(members.map((m) => m.capitalNet + m.exonere)) +
        rfrCapitaux +
        retirementSavings,
    ),
  );

  // 7 bis. Hauts revenus. CEHR sur le revenu de référence, revenus exceptionnels en entier (QUOKIREHR), au prorata des revenus
  // imposables en France en cas de taux effectif (CHRTEFF).
  // shortcut: sans le lissage de l'art. 223 sexies II (revenu 1,5 fois supérieur à la moyenne des deux années d'avant), qui demanderait ces deux revenus.
  const hr = p.highIncome;
  const nbAdultes = couple ? 2 : 1;
  const baseCehr = referenceIncome + c["0XX"] - quartExceptionnel;
  const cehrBrute = arr(
    somme(
      hr.taxBands.map(
        ([lower, upper, rate]) =>
          Math.max(0, Math.min(baseCehr, upper * nbAdultes) - lower * nbAdultes) * rate,
      ),
    ),
  );
  const cehr =
    exemptIncomeForRate > 0 && cehrBrute > 0
      ? arr((cehrBrute * (baseCehr - exemptIncomeForRate)) / baseCehr)
      : cehrBrute;
  // CDHR : ce qui manque pour atteindre 20 % du revenu (COTCDH − IMPCDHR). L'impôt comparé reprend certains avantages (CDHRRICI).
  const mn = hr.minimum;
  const baseCdhr = Math.max(0, referenceIncome - c["2DM"]);
  const cotisationMinimale = Math.min(
    arr(baseCdhr * mn.rate),
    baseCdhr < mn.taperEnd * nbAdultes
      ? arr(Math.max(0, baseCdhr - hr.threshold * nbAdultes) * mn.taperRate)
      : Infinity,
  );
  const impotCompare =
    taxAfterReductions +
    reductionBreakdown.revenusEtrangers +
    reductionBreakdown.rentalScheme +
    taxBreaksClawback +
    flatTax +
    lumpSumPensionTax +
    riskPreventionCredit -
    credits +
    cehr +
    (couple ? mn.coupleIncrease : 0) +
    mn.perPersonIncrease * dependants;
  const cdhr =
    baseCdhr > hr.threshold * nbAdultes ? Math.max(0, cotisationMinimale - impotCompare) : 0;

  // 8. Impositions à taux proportionnel, crédit sur valeurs étrangères (2AB, limité à l'impôt : CIRCMAVFT),
  // hauts revenus, reprises (8TF, plafonnement), puis seuil de mise en recouvrement (avant crédits)
  const impositions = taxAfterReductions + flatTax + lumpSumPensionTax;
  const foreignSecuritiesCredit = Math.min(c["2AB"], impositions);
  const taxBeforeCredits = impositions + taxBreaksClawback + cehr + cdhr + c["8TF"];
  // Foreign income with a credit equal to the French tax: the credit also covers its share of both contributions (BCICHR, CICDHRD)
  const highIncomeCredit =
    (cehr > 0 ? arr((cehr * baseRevenusEtrangers) / baseCehr) : 0) +
    (cdhr > 0 ? arr((cdhr * baseRevenusEtrangers) / baseCdhr) : 0);
  const totalCredits = foreignSecuritiesCredit + highIncomeCredit + credits;
  const netAvantSeuil = taxBeforeCredits - totalCredits;
  // Too small to be collected (61 € before credits, 12 € after them). A refund is still reduced by the tax, however small (IRN8EA)
  const uncollectedTax =
    taxBeforeCredits < p.collectionThreshold ||
    (totalCredits > 0 && netAvantSeuil < p.collectionThresholdAfterCredits)
      ? Math.max(0, netAvantSeuil)
      : 0;
  const netTax = netAvantSeuil - uncollectedTax;

  // 9. Prélèvements déjà payés : retenues et acomptes de chaque déclarant, nets des sommes rendues, acompte de 12,8 % sur les RCM (2CK),
  // avance de janvier (8EA)
  const withheldTax = c["8HV"] + (couple ? c["8IV"] : 0);
  const instalmentsPaid = c["8HW"] + (couple ? c["8IW"] : 0);
  const refundsReceived = c["8HY"] + (couple ? c["8IY"] : 0);
  const balance = netTax - withheldTax - instalmentsPaid + refundsReceived - c["2CK"] + c["8EA"];

  // Prélèvements sociaux sur les revenus fonciers, plus-values et rentes viagères (code M : RDRFPS, CSGCTD, MPSOL), sur l'avis mais hors impôt sur le revenu.
  // Intérêts, dividendes et assurance-vie : l'établissement payeur les prélève. Dès qu'une des cases qui le disent est remplie,
  // le reste est dû sur l'avis (RDRCM1) ; sans aucune, on suppose que tout est prélevé. 2DI ne supporte que la CSG et la CRDS.
  // La base des loyers est le revenu foncier net : 4BC s'y impute en totalité, comme sur le revenu foncier. Seuil de 61 € sur leur total.
  const ps = p.socialLevies;
  const rcmDejaPreleves = c["2BH"] + c["2CG"] + c["2DF"] + c["2DG"];
  const unwithheldInvestmentIncome =
    rcmDejaPreleves > 0 ? Math.max(0, grossInvestmentIncome + c["2DM"] - rcmDejaPreleves) : 0;
  const investmentLevyBase = c["3VG"] + rentesFrancaises + unwithheldInvestmentIncome;
  const rentalCsgCrds = arr(netRentalIncome * ps.csgCrds);
  const investmentCsgCrdsDue = arr((investmentLevyBase + c["2DI"]) * ps.investmentCsgCrds);
  const solidarityLevy = arr((netRentalIncome + investmentLevyBase) * ps.solidarity);
  // Loyers étrangers avec crédit égal à l'impôt français : le crédit couvre aussi les prélèvements sociaux (CICSG, CIPSOL)
  const foreignLevyCredit =
    Math.min(rentalCsgCrds + investmentCsgCrdsDue, arr(baseFoncierCI * ps.csgCrds)) +
    Math.min(solidarityLevy, arr(baseFoncierCI * ps.solidarity));
  const totalLevies = rentalCsgCrds + investmentCsgCrdsDue + solidarityLevy - foreignLevyCredit;
  // Acomptes payés nets des régularisations ; sous le seuil de 61 €, ils sont rendus en entier
  const leviesAlreadyPaid = c["8HX"] - c["8HZ"] + c["8IX"] - c["8IZ"];
  const socialLevies = totalLevies >= p.collectionThreshold ? totalLevies : 0;
  const leviesBalance = socialLevies - leviesAlreadyPaid;
  // Case 6DE l'an prochain : CSG des seuls revenus imposés au barème, donc sans les plus-values au PFU
  const nextYearDeductibleCsg =
    socialLevies > 0
      ? arr(
          (Math.max(0, netRentalIncome - baseFoncierCI) +
            rentesFrancaises +
            (opt ? c["3VG"] + unwithheldInvestmentIncome : 0)) *
            ps.deductibleCsg,
        )
      : 0;

  // Taux de PAS du foyer (CGI art. 204 H, BOI-IR-PAS-20-20-10), appliqué à partir de septembre suivant.
  // shortcut: « autres revenus » traités comme hors champ du PAS. L'abattement des assistants maternels (1GA…) entre dans l'assiette (TSTAUXRAS).
  // Withheld at source: gross in the base (TSTAUXRAS). Paid by instalments (royalties, other foreign income, alimony, annuities, rents):
  // net in the base (REVACOMP). Foreign income with a credit equal to the French tax stays out of both.
  // Revenus fonciers étrangers avec crédit égal à l'impôt français hors champ (RFTAUXF)
  const foncierPas = netRentalIncome - foncierCI;
  const pick = (list, indexes) => somme(indexes.map((i) => list[i]));
  const withheld = members.map((m, i) => {
    const wages = repartir(m.deduction, m.wages).map((x, j) => m.wages[j] - x);
    const pensions = repartir(pensionAllowances[i], m.pensions).map((x, j) => m.pensions[j] - x);
    return {
      gross:
        pick(m.wages, [0, 3, 4, 6, 7]) +
        m.childminders +
        pick(m.pensions, [0, 3]) +
        m.retirementPlan,
      net:
        Math.max(0, pick(wages, [0, 3, 4, 6, 7])) +
        Math.max(0, pick(pensions, [0, 3]) + m.retirementPlan),
      instalments:
        Math.max(0, wages[2]) + Math.max(0, wages[5]) + Math.max(0, pick(pensions, [2, 4])),
    };
  });
  const instalmentIncome = somme(withheld.map((w) => w.instalments)) + annuities + foncierPas;
  const assiettePas = somme(withheld.map((w) => w.gross)) + instalmentIncome;
  const partPas =
    grossIncome > 0
      ? Math.min(1, (somme(withheld.map((w) => w.net)) + instalmentIncome) / grossIncome)
      : 0;
  const withholdingRate =
    taxAfterDiscount >= p.collectionThreshold && assiettePas > 0
      ? Math.min(80, arr(floor((arr(taxAfterDiscount * partPas) / assiettePas) * 10000) / 10) / 10)
      : 0;

  const taxBands = p.brackets
    .filter(([lower]) => incomePerShare > lower)
    .map(([lower, upper, rate]) => {
      const amount = Math.min(incomePerShare, upper) - lower;
      return { lower, upper, rate, amount, tax: amount * rate };
    });
  // Taux marginal : sur le quotient des parts de base quand le QF est plafonné (code M : WTXMARJ).
  const baseTmi = arr(plafonne ? taxableIncome / baseShares : incomePerShare);
  const marginalRate =
    p.brackets.filter(([lower]) => baseTmi > lower).reduce((t, [, , rate]) => rate, 0) * 100;

  return {
    couple,
    members: members.map((m, i) => ({
      grossWages: m.gross,
      deduction: m.deduction,
      actualExpenses: m.actualExpenses,
      grossPensions: m.grossPensions + m.retirementPlan,
      pensionAllowance: pensionAllowances[i],
    })),
    netWages,
    pensionAllowance,
    netPensions,
    annuities,
    lumpSumPensionTax,
    foreignIncomeCredit,
    referenceIncome,
    grossInvestmentIncome,
    grossInvestmentIncomeAtScale,
    lifeInsuranceAllowanceAtScale,
    dividendAllowance,
    lifeInsuranceAllowance,
    investmentExpenses,
    investmentLossUsed,
    investmentLossCarriedForward,
    investmentIncomeAtScale,
    capitalGainsAtScale,
    flatTaxBase,
    flatTax,
    investmentOptionRelevant: rcm128 + rcm75 + c["3VG"] > 0,
    foreignSecuritiesCredit,
    highIncomeCredit,
    lifeInsuranceCredit,
    netRentalIncome,
    deductibleRentalLoss,
    rentalLossCarriedForward,
    grossIncome,
    deductibleCsg,
    alimonyPaid,
    otherDeductions,
    retirementSavings,
    deductedCharges,
    netGlobalIncome,
    seniorAllowance,
    marriedChildrenAllowance,
    taxableIncome,
    baseShares,
    shares,
    incomePerShare,
    exemptIncomeForRate,
    scaleTax,
    cap,
    uncappedReferenceTax,
    capEffect,
    exceptionalIncomeTax,
    effectiveRateEffect,
    grossTax,
    overseasReduction,
    lowIncomeDiscount,
    taxAfterDiscount,
    reductions,
    computedReductions,
    taxAfterReductions,
    reductionBreakdown,
    donationsCarriedForward,
    taxBreaksClawback,
    uncollectedTax,
    taxBeforeCredits,
    unionDuesCredit,
    homeHelpCredit,
    childcareCredit,
    riskPreventionCredit,
    credits,
    cehr,
    cdhr,
    nextRetirementCaps,
    withheldTax,
    instalmentsPaid,
    refundsReceived,
    netTax,
    balance,
    investmentLevyBase,
    unwithheldInvestmentIncome,
    rentalCsgCrds,
    investmentCsgCrdsDue,
    solidarityLevy,
    foreignLevyCredit,
    totalLevies,
    socialLevies,
    leviesAlreadyPaid,
    leviesBalance,
    nextYearDeductibleCsg,
    withholdingRate,
    marginalRate,
    averageRate: revenuReference > 0 ? (Math.max(0, netTax) / revenuReference) * 100 : 0,
    taxBands,
  };
}

export function computeTax(answers, taxYear) {
  const p = TAX_PARAMETERS[taxYear];
  if (!p) throw new Error(`Millésime inconnu : ${taxYear}`);
  const r = calculer(answers, p);
  // Comparaison PFU / barème pour les capitaux mobiliers : l'option 2OP vaut pour tout le foyer.
  const other = r.investmentOptionRelevant
    ? calculer({ ...answers, "2OP": !answers["2OP"] }, p).netTax
    : null;
  return {
    taxYear,
    incomeYear: p.incomeYear,
    provisional: p.provisional,
    ...r,
    taxWithOtherOption: other,
  };
}
