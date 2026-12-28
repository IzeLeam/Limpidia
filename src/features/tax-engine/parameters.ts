import { type Residence } from "./answers";
import { type RentalSchemeBox } from "./boxes";

// Legal amounts by tax year. To add one, follow « Ajouter une année » in docs/regles-de-calcul.md.
// Each amount carries its source. "Brochure 2026" = Brochure pratique IR 2026 (DGFiP, 2025 income);
// "code M 2025" = the official source code of the computation, with the name of its variables.

export type Bracket = readonly [lower: number, upper: number, rate: number];

type RateAndCap = { rate: number; cap: number };

/** Box 7UQ changed meaning in 2027: donations made at the end of 2025, then donations for the castle of Chambord. */
type DonationsAt75 = RateAndCap &
  ({ yearEndCap: number; chambord?: undefined } | { yearEndCap?: undefined; chambord: number });

export type TaxParameters = {
  incomeYear: number;
  /** The law is not published yet. */
  provisional: boolean;
  /** The tax year whose rules the official simulator still applies, when it is not this one. */
  officialSiteTaxYear?: string;

  brackets: readonly Bracket[];
  halfShareCap: number;
  singleParentCap: number;
  halfShareCapBoxL: number;
  disabilityTopUp: number;
  widowTopUp: number;
  lowIncomeDiscount: { single: number; couple: number; rate: number };
  overseas: Partial<Record<Residence, RateAndCap>>;
  collectionThreshold: number;
  collectionThresholdAfterCredits: number;

  allowance: { rate: number; min: number; max: number };
  wages: { exemptOvertime: number; exemptValueSharingBonus: number };
  pensions: RateAndCap & { min: number; retirementPensionCap?: number };
  lumpSumPensions: number;
  lifeAnnuities: readonly number[];
  investmentIncome: {
    flatTax: number;
    lifeInsuranceFlatTax: number;
    dividendAllowance: number;
    lifeInsuranceAllowance: number;
    privilegedRegimeFactor: number;
    prepaidLevy: number;
  };
  rental: { microCap: number; microAllowance: number; rentalLossCap: number };

  pre2006AlimonyFactor: number;
  marriedChildAllowance: number;
  seniorAllowance: {
    amount: number;
    doubleAllowanceIncome: number;
    singleAllowanceIncome: number;
  };
  retirementSavings: { rate: number; min: number; max: number; newcomers: number };
  ages: { seniors: number; veterans: number };

  donations75: DonationsAt75;
  reductions: {
    publicInterestDonations: { rate: number; incomeShareCap: number; politicalPartyCap: number };
    rentalScheme: Record<RentalSchemeBox, number>;
    nursingHome: RateAndCap;
    schooling: { middleSchool: number; highSchool: number; higherEducation: number };
    survivorAnnuity: RateAndCap & { increase: number; sharedCustodyIncrease: number };
    compensatoryAllowance: RateAndCap;
  };
  credits: {
    homeHelp: RateAndCap & {
      firstYearCap: number;
      disabilityCap: number;
      increase: number;
      increasedCap: number;
      firstYearIncreasedCap: number;
      increaseAge: number;
    };
    childcare: { rate: number; perChildCap: number; sharedCustodyCap: number };
    unionDues: { rate: number; incomeLimit: number };
    riskPrevention: RateAndCap;
  };
  taxBreaksCap: number;

  highIncome: {
    threshold: number;
    taxBands: readonly Bracket[];
    minimum: {
      rate: number;
      taperEnd: number;
      taperRate: number;
      coupleIncrease: number;
      perPersonIncrease: number;
    };
  };
  socialLevies: {
    csgCrds: number;
    investmentCsgCrds: number;
    solidarity: number;
    deductibleCsg: number;
  };
};

const COMMON = {
  collectionThreshold: 61, // CGI art. 1657 1 bis; brochure 2026 p. 61
  collectionThresholdAfterCredits: 12, // brochure 2026 p. 61, note 65
  investmentIncome: {
    flatTax: 0.128, // CGI art. 200 A; code M 2025 (TX128)
    // Life insurance over 8 years, payments since 27.9.2017, up to €150,000 outstanding (2VV, 2VO) — CGI art. 200 A; code M 2025 (TX075)
    lifeInsuranceFlatTax: 0.075,
    dividendAllowance: 0.4, // 2DC, 2FU with box 2OP — CGI art. 158-3-2°; code M 2025 (RCMRABD)
    // Life insurance over 8 years: €4,600, doubled for a married couple or civil partners — CGI art. 125-0 A; code M 2025 (PLAF_RCMAV1)
    lifeInsuranceAllowance: 4600,
    privilegedRegimeFactor: 1.25, // 2GO income — CGI art. 158-7; code M 2025 (MAJREV)
    // Prélèvement libératoire already paid on 2DH, given back on the part covered by the allowance — code M 2025 (TX_PREVLIB, EPAV)
    prepaidLevy: 0.075,
  },
  rental: {
    microCap: 15000, // CGI art. 32; brochure 2026 p. 55
    microAllowance: 0.3, // same sources
    rentalLossCap: 10700, // CGI art. 156-I-3°
  },
  // Social levies on rents, 17.2 %: the CSG increase of the LFSS 2026 (10.6 %) does not concern them.
  // CSS art. L136-6 and L136-8, ordonnance 96-50 art. 15, CSS art. L235-1; code M 2025 (T_CSGCRDS, TXPSOL, TX068, BCSGTD)
  // Capital gains (3VG) and annuities (1AW…): 11.1 % of CSG and CRDS after that increase, from the 2025 income on.
  // CSS art. L136-6 and L136-8 (LFSS 2026); seen on the official simulator 2026 ("CSG - CRDS 11,10 %")
  socialLevies: {
    csgCrds: 0.097,
    investmentCsgCrds: 0.111,
    solidarity: 0.075,
    deductibleCsg: 0.068,
  },
  // Tax reductions (not refunded). Cap on the 75 % donations: see donations75, specific to each year.
  reductions: {
    publicInterestDonations: { rate: 0.66, incomeShareCap: 0.2, politicalPartyCap: 15000 }, // CGI art. 200-1 and 3; code M 2025 (TX_REDDON, TX_BASEDUP, LIM15000)
    // Rate of each box, printed on the return (intermediate, social and very social rents, with or without an intermediary)
    rentalScheme: {
      "7BK": 0.15,
      "7BL": 0.2,
      "7BM": 0.35,
      "7BN": 0.4,
      "7BO": 0.65,
      "7AK": 0.15,
      "7AL": 0.2,
      "7AM": 0.35,
      "7AN": 0.4,
      "7AO": 0.65,
    }, // CGI art. 199 tricies; code M 2025 (RLOCANA)
    nursingHome: { rate: 0.25, cap: 10000 }, // dependent residents, per person — CGI art. 199 quindecies; code M 2025 (TX_CURE, LIM_CURE)
    schooling: { middleSchool: 61, highSchool: 153, higherEducation: 183 }, // per child, half in shared custody — CGI art. 199 quater F; code M 2025 (MTRC, MTRL, MTRS)
    // €1,525 + €300 per dependent child (€150 in shared custody) — CGI art. 199 septies; code M 2025 (PLAF_RSURV, PLAF_COMPSURV)
    survivorAnnuity: { rate: 0.25, cap: 1525, increase: 300, sharedCustodyIncrease: 150 },
    compensatoryAllowance: { rate: 0.25, cap: 30500 }, // CGI art. 199 octodecies; code M 2025 (TX_PRESCOMP, PLAFPRESCOMP)
  },
  // Tax credits (refunded)
  credits: {
    // €12,000 (€15,000 the 1st year, €20,000 with a disability), plus €1,500 per child or member over 65,
    // up to €15,000 (€18,000 the 1st year) — CGI art. 199 sexdecies; code M 2025 (LIM_AIDOMI…, MAJSALDOM)
    homeHelp: {
      rate: 0.5,
      cap: 12000,
      firstYearCap: 15000,
      disabilityCap: 20000,
      increase: 1500,
      increasedCap: 15000,
      firstYearIncreasedCap: 18000,
      increaseAge: 65,
    },
    // Per child under 6, half in shared custody — CGI art. 200 quater B; code M 2025 (PLAF_REDGARD, PLAF_REDGARDQAR)
    childcare: { rate: 0.5, perChildCap: 3500, sharedCustodyCap: 1750 },
    // Dues kept up to 1 % of wages and pensions, without actual expenses — CGI art. 199 quater C; code M 2025 (TX_BASECOTSYN, TX_REDCOTSYN)
    unionDues: { rate: 0.66, incomeLimit: 0.01 },
    // PPRT work: main home capped at €20,000 (total of the previous years not asked) — CGI art. 200 quater A; code M 2025 (TX40, PLAF20000)
    riskPrevention: { rate: 0.4, cap: 20000 },
  },
  // Plafonnement global des niches: Loc'Avantages, home help and childcare — CGI art. 200-0 A; code M 2025 (A13REELA, LIM10000)
  taxBreaksCap: 10000,
  // Contributions on high incomes. Thresholds for a single person, doubled for a married couple or civil partners.
  highIncome: {
    threshold: 250000, // of both contributions
    taxBands: [
      [250000, 500000, 0.03],
      [500000, Infinity, 0.04],
    ], // CEHR — CGI art. 223 sexies; code M 2025 (LIMHR1, TXHR1, TXHR2)
    // CDHR: tax raised to 20 % of the income, with a gradual start up to €330,000 — CGI art. 224; code M 2025 (chap-thr)
    minimum: {
      rate: 0.2,
      taperEnd: 330000,
      taperRate: 0.825,
      coupleIncrease: 12500,
      perPersonIncrease: 1500,
    },
  },
  // Exempt part of overtime and of the prime de partage de la valeur (doubled with box 1AV…)
  wages: { exemptOvertime: 7500, exemptValueSharingBonus: 3000 }, // CGI art. 81 quater; code M 2025 (LIM7500, LIM3000)
  // Taxable part of the rentes viagères à titre onéreux by age at the first payment: under 50, 50 to 59, 60 to 69, 70 and over
  lifeAnnuities: [0.7, 0.5, 0.4, 0.3], // CGI art. 158-6; code M 2025 (TXRVT1 to TXRVT4)
  // Alimony set by a final court decision before 2006 (6GI, 6GJ, 6GP): increased by 25 %.
  // The cap per adult child is the allowance for a married child (CGI art. 156 II 2° refers to art. 196 B).
  pre2006AlimonyFactor: 1.25, // code M 2025 (MAJREV, LIM_PENSALENF)
  lumpSumPensions: 0.075, // tax on pensions paid as a lump sum (1AT…) — CGI art. 163 bis; code M 2025 (T_PCAPTAX)
  ages: { seniors: 65, veterans: 74 }, // code M 2025: LIM_AGE_ABVIEUX, LIM_AGE_LET_S
  // Overseas reduction: I = Guadeloupe, Martinique, La Réunion; G = Guyane, Mayotte.
  overseas: { I: { rate: 0.3, cap: 2450 }, G: { rate: 0.4, cap: 4050 } }, // CGI art. 197 I 3; code M 2025 (PLAF_RABDOM, PLAF_RABGUY)
} satisfies Partial<TaxParameters>;

export const TAX_PARAMETERS = {
  2026: {
    ...COMMON,
    incomeYear: 2025,
    provisional: false,
    // Per share — CGI art. 197 I 1 (LF 2026); code M 2025 (LIM_INF_BAR*)
    brackets: [
      [0, 11600, 0],
      [11600, 29579, 0.11],
      [29579, 84577, 0.3],
      [84577, 181917, 0.41],
      [181917, Infinity, 0.45],
    ],
    allowance: { rate: 0.1, min: 509, max: 14555 }, // CGI art. 83-3°; code M 2025 (MIN_DEDSFORFTS, PLAF_DEDFORFTS)
    // 10 % allowance on pensions: minimum per pensioner, cap per household — CGI art. 158-5 a; code M 2025 (MIN_DEDPR, PLAF_DEDPRFOYER)
    pensions: { rate: 0.1, min: 454, cap: 4439 },
    halfShareCap: 1807, // CGI art. 197 I 2; code M 2025 (PLAF_DEMIPART)
    singleParentCap: 4262, // CGI art. 197 I 2; code M 2025 (PLAF_COMPPART)
    halfShareCapBoxL: 1079, // box L; code M 2025 (PLAF_CDPART)
    disabilityTopUp: 1801, // disability, veterans, war widows; code M 2025 (PLAF_PLACOMP)
    widowTopUp: 2011, // widowed with a dependant; code M 2025 (PLAFIMP)
    marriedChildAllowance: 6855, // CGI art. 196 B; code M 2025 (ABAT_ENF_MARIES)
    // CGI art. 157 bis; code M 2025 (ABAT_UNVIEUX, LIM_ABTRNGSIMP, LIM_ABTRNGDBL)
    seniorAllowance: { amount: 1411, doubleAllowanceIncome: 17670, singleAllowanceIncome: 28430 },
    // The law gives the décote no threshold: it fades out by itself (code M: DEC11).
    lowIncomeDiscount: { single: 897, couple: 1483, rate: 0.4525 }, // CGI art. 197 I 4 a; code M 2025 (SEUIL_DECOTE1/2)
    // Donations to organisations that help people in need (7UD, 7VA): 75 % up to €1,000, raised to €2,000 with the donations
    // made from 14.10 to 31.12.2025 (7UQ) — CGI art. 200-1 ter; code M 2025 (BAALIM, PLAF_REDREPAS, PLAF_REDREPAS2)
    donations75: { rate: 0.75, cap: 1000, yearEndCap: 2000 },
    // Retirement savings cap opened by the income of the year: at least 10 % of the plafond de la Sécurité sociale (PASS), at most
    // 10 % of 8 times it — CGI art. 163 quatervicies; PASS 2025: €47,100; code M 2025 (LIM_PERPMIN, LIM_PERPMAX)
    retirementSavings: { rate: 0.1, min: 4710, max: 37680, newcomers: 4 },
  },
  2027: {
    ...COMMON,
    incomeYear: 2026,
    // Loi de finances pour 2027 ("LF 2027"): final text no. 413 of 18.12.2026, article numbers of that text.
    // Not enacted yet on 28.12.2026: set to false after the decision of the Conseil constitutionnel and the publication in the JO.
    provisional: true,
    // The official simulator 2027 still computes with the 2026 parameters (seen on 26.12.2026): remove once it is updated.
    officialSiteTaxYear: "2026",
    brackets: [
      [0, 11855, 0],
      [11855, 30230, 0.11],
      [30230, 86438, 0.3],
      [86438, 185919, 0.41],
      [185919, Infinity, 0.45],
    ], // LF 2027 art. 2, I-H-1°
    // Not given by the law: indexed like the 1st bracket of art. 2, I-H-1° (11,855 / 11,600), rounded to the euro.
    // To be confirmed (brochure 2027).
    allowance: { rate: 0.1, min: 520, max: 14875 },
    // Minimum and cap: same indexing (LF 2027 art. 2, I-F: "dans la même proportion"), 454 → 464, 4,439 → 4,537. To be confirmed.
    // Lower cap of €1,000 for retirement pensions only: LF 2027 art. 7, I. Exception (notTaxable2025): art. 7, II.
    pensions: { rate: 0.1, min: 464, cap: 4537, retirementPensionCap: 1000 },
    halfShareCap: 1847, // LF 2027 art. 2, I-H-2° a
    singleParentCap: 4356, // LF 2027 art. 2, I-H-2° b
    halfShareCapBoxL: 1103, // LF 2027 art. 2, I-H-2° c
    disabilityTopUp: 1841, // LF 2027 art. 2, I-H-2° d
    widowTopUp: 2055, // LF 2027 art. 2, I-H-2° e
    marriedChildAllowance: 7006, // LF 2027 art. 2, I-G
    // Not given by the law: indexed like the 1st bracket (11,855 / 11,600); thresholds rounded up to the next ten and
    // allowance to the euro, as seen from 2023 to 2025. To be confirmed (brochure 2027).
    seniorAllowance: { amount: 1442, doubleAllowanceIncome: 18060, singleAllowanceIncome: 29060 },
    lowIncomeDiscount: { single: 915, couple: 1513, rate: 0.4525 }, // LF 2027 art. 2, I-H-3°
    // Unchanged by the LF 2027. LF 2026 no. 2026-103: cap on the 75 % donations raised to €2,000 (art. 28); 2026 donations for
    // the restoration of the castle of Chambord (7UQ) at 75 % up to a separate cap of €1,000 (art. 30).
    donations75: { rate: 0.75, cap: 2000, chambord: 1000 },
    retirementSavings: { rate: 0.1, min: 4806, max: 38448, newcomers: 4 }, // PASS 2026: €48,060 (arrêté du 22.12.2025)
    // Reduction for schooling costs removed: LF 2027 art. 3, I-2° (repeals art. 199 quater F of the CGI)
    reductions: {
      ...COMMON.reductions,
      schooling: { middleSchool: 0, highSchool: 0, higherEducation: 0 },
    },
  },
} satisfies Record<number, TaxParameters>;
