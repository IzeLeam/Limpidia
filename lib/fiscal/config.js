// Paramètres fiscaux indexés par millésime (année d'imposition). Ajouter une année = ajouter une entrée.
// Chaque montant porte sa source. « Brochure 2026 » = Brochure pratique IR 2026 (DGFiP, revenus 2025).

const COMMUNS = {
  seuilRecouvrement: 61, // CGI art. 1657 1 bis ; brochure 2026 p. 61
  seuilRecouvrementApresCredits: 12, // brochure 2026 p. 61, note 65
  rcm: {
    pfu: 0.128, // CGI art. 200 A ; code M 2025 (TX128)
    // Assurance-vie de plus de 8 ans, versements depuis le 27.9.2017 jusqu'à 150 000 € d'encours (2VV, 2VO) — CGI art. 200 A ; code M 2025 (TX075)
    pfuAssuranceVie: 0.075,
    abattementDividendes: 0.40, // 2DC, 2FU avec l'option 2OP — CGI art. 158-3-2° ; code M 2025 (RCMRABD)
    // Assurance-vie de plus de 8 ans : 4 600 €, doublé pour un couple marié ou pacsé — CGI art. 125-0 A ; code M 2025 (PLAF_RCMAV1)
    abattementAssuranceVie: 4600,
    majorationRegimePrivilegie: 1.25, // revenus 2GO — CGI art. 158-7 ; code M 2025 (MAJREV)
    // Prélèvement libératoire déjà payé sur 2DH, restitué sur la part couverte par l'abattement — code M 2025 (TX_PREVLIB, EPAV)
    prelevementLiberatoire: 0.075,
  },
  foncier: {
    microPlafond: 15000, // CGI art. 32 ; brochure 2026 p. 55
    microAbattement: 0.30, // idem
    deficitImputableMax: 10700, // CGI art. 156-I-3°
  },
  // Prélèvements sociaux sur les revenus fonciers, 17,2 % : la hausse de CSG de la LFSS 2026 (10,6 %) ne les vise pas.
  // CSS art. L136-6 et L136-8, ordonnance 96-50 art. 15, CSS art. L235-1 ; code M 2025 (T_CSGCRDS, TXPSOL, TX068, BCSGTD)
  // Plus-values (3VG) et rentes viagères (1AW…) : 11,1 % de CSG et CRDS après cette hausse, dès les revenus 2025.
  // CSS art. L136-6 et L136-8 (LFSS 2026) ; constaté sur le simulateur officiel 2026 (« CSG - CRDS 11,10 % »)
  prelevementsSociaux: { csgCrds: 0.097, csgCrdsMobiliers: 0.111, solidarite: 0.075, csgDeductible: 0.068 },
  // Réductions d'impôt (non remboursables). Plafond des dons à 75 % : voir dons75, propre à chaque millésime.
  reductions: {
    donsInteretGeneral: { taux: 0.66, plafondRevenu: 0.20, plafondPartis: 15000 }, // CGI art. 200-1 et 3 ; code M 2025 (TX_REDDON, TX_BASEDUP, LIM15000)
    // Taux par case, imprimés sur la déclaration (location intermédiaire, sociale, très sociale ; avec ou sans intermédiation)
    locAvantages: { '7BK': 0.15, '7BL': 0.20, '7BM': 0.35, '7BN': 0.40, '7BO': 0.65,
      '7AK': 0.15, '7AL': 0.20, '7AM': 0.35, '7AN': 0.40, '7AO': 0.65 }, // CGI art. 199 tricies ; code M 2025 (RLOCANA)
    hebergement: { taux: 0.25, plafond: 10000 }, // dépendance, par personne hébergée — CGI art. 199 quindecies ; code M 2025 (TX_CURE, LIM_CURE)
    scolarite: { college: 61, lycee: 153, superieur: 183 }, // par enfant, moitié en résidence alternée — CGI art. 199 quater F ; code M 2025 (MTRC, MTRL, MTRS)
    // Plafond 1 525 € + 300 € par enfant à charge (150 € en résidence alternée) — CGI art. 199 septies ; code M 2025 (PLAF_RSURV, PLAF_COMPSURV)
    renteSurvie: { taux: 0.25, plafond: 1525, majoration: 300, majorationAlternee: 150 },
    prestationCompensatoire: { taux: 0.25, plafond: 30500 }, // CGI art. 199 octodecies ; code M 2025 (TX_PRESCOMP, PLAFPRESCOMP)
  },
  // Crédits d'impôt (remboursables)
  credits: {
    // Plafond 12 000 € (15 000 € la 1re année, 20 000 € en cas d'invalidité), majoré de 1 500 € par enfant ou membre de plus de 65 ans,
    // dans la limite de 15 000 € (18 000 € la 1re année) — CGI art. 199 sexdecies ; code M 2025 (LIM_AIDOMI…, MAJSALDOM)
    emploiDomicile: { taux: 0.50, plafond: 12000, plafondPremiereAnnee: 15000, plafondInvalidite: 20000,
      majoration: 1500, plafondMajore: 15000, plafondMajorePremiereAnnee: 18000, ageMajoration: 65 },
    // Par enfant de moins de 6 ans, moitié en résidence alternée — CGI art. 200 quater B ; code M 2025 (PLAF_REDGARD, PLAF_REDGARDQAR)
    gardeEnfants: { taux: 0.50, plafondParEnfant: 3500, plafondAlternee: 1750 },
    // Cotisations retenues dans la limite de 1 % des salaires et pensions, sans frais réels — CGI art. 199 quater C ; code M 2025 (TX_BASECOTSYN, TX_REDCOTSYN)
    syndicats: { taux: 0.66, limiteRevenus: 0.01 },
    // Travaux PPRT : habitation principale plafonnée à 20 000 € (cumul des années antérieures non saisi) — CGI art. 200 quater A ; code M 2025 (TX40, PLAF20000)
    pprt: { taux: 0.40, plafond: 20000 },
  },
  // Plafonnement global des niches : Loc'Avantages, emploi à domicile et garde d'enfants — CGI art. 200-0 A ; code M 2025 (A13REELA, LIM10000)
  plafondNiches: 10000,
  // Contributions sur les hauts revenus. Seuils pour une personne seule, doublés pour un couple marié ou pacsé.
  hautsRevenus: {
    seuil: 250000, // des deux contributions
    tranches: [[250000, 500000, 0.03], [500000, Infinity, 0.04]], // CEHR — CGI art. 223 sexies ; code M 2025 (LIMHR1, TXHR1, TXHR2)
    // CDHR : impôt porté à 20 % du revenu, avec une entrée progressive jusqu'à 330 000 € — CGI art. 224 ; code M 2025 (chap-thr)
    minimum: { taux: 0.20, finDecote: 330000, tauxDecote: 0.825, majorationCouple: 12500, majorationPersonne: 1500 },
  },
  // Part exonérée des heures supplémentaires et de la prime de partage de la valeur (doublée si case 1AV…)
  salaires: { heuresSupExonerees: 7500, ppvExoneree: 3000 }, // CGI art. 81 quater ; code M 2025 (LIM7500, LIM3000)
  // Fraction imposable des rentes viagères à titre onéreux selon l'âge d'entrée en jouissance :
  // moins de 50 ans, 50 à 59, 60 à 69, 70 et plus
  rentesViageres: [0.70, 0.50, 0.40, 0.30], // CGI art. 158-6 ; code M 2025 (TXRVT1 à TXRVT4)
  // Pensions alimentaires fixées par une décision de justice définitive avant 2006 (6GI, 6GJ, 6GP) : majorées de 25 %.
  // Le plafond par enfant majeur est le montant de l'abattement pour enfant marié (CGI art. 156 II 2° renvoie à l'art. 196 B).
  majorationPensionsAvant2006: 1.25, // code M 2025 (MAJREV, LIM_PENSALENF)
  pensionsCapital: 0.075, // prélèvement sur pensions en capital (1AT…) — CGI art. 163 bis ; code M 2025 (T_PCAPTAX)
  ages: { personnesAgees: 65, anciensCombattants: 74 }, // code M 2025 : LIM_AGE_ABVIEUX, LIM_AGE_LET_S
  // Réduction d'impôt outre-mer : I = Guadeloupe, Martinique, Réunion ; G = Guyane, Mayotte.
  outreMer: { I: { taux: 0.30, plafond: 2450 }, G: { taux: 0.40, plafond: 4050 } }, // CGI art. 197 I 3 ; code M 2025 (PLAF_RABDOM, PLAF_RABGUY)
};

export const PARAMETRES = {
  2026: {
    ...COMMUNS,
    revenus: 2025,
    provisoire: false,
    // [bas, haut, taux] par part — CGI art. 197 I 1 (LF 2026) ; code M 2025 (LIM_INF_BAR*)
    bareme: [
      [0, 11600, 0],
      [11600, 29579, 0.11],
      [29579, 84577, 0.30],
      [84577, 181917, 0.41],
      [181917, Infinity, 0.45],
    ],
    abattement: { taux: 0.10, min: 509, max: 14555 }, // CGI art. 83-3° ; code M 2025 (MIN_DEDSFORFTS, PLAF_DEDFORFTS)
    // Abattement de 10 % sur pensions : minimum par pensionné, plafond par foyer — CGI art. 158-5 a ; code M 2025 (MIN_DEDPR, PLAF_DEDPRFOYER)
    pensions: { taux: 0.10, min: 454, plafond: 4439 },
    plafondDemiPart: 1807, // CGI art. 197 I 2 ; code M 2025 (PLAF_DEMIPART)
    plafondParentIsole: 4262, // CGI art. 197 I 2 ; code M 2025 (PLAF_COMPPART)
    plafondDemiPartL: 1079, // case L ; code M 2025 (PLAF_CDPART)
    complementInvalidite: 1801, // invalidité, anciens combattants, veuves de guerre ; code M 2025 (PLAF_PLACOMP)
    complementVeuf: 2011, // veuf avec personne à charge ; code M 2025 (PLAFIMP)
    abattementEnfantMarie: 6855, // CGI art. 196 B ; code M 2025 (ABAT_ENF_MARIES)
    // CGI art. 157 bis ; code M 2025 (ABAT_UNVIEUX, LIM_ABTRNGSIMP, LIM_ABTRNGDBL)
    abattementPersonnesAgees: { montant: 1411, revenuDouble: 17670, revenuSimple: 28430 },
    // La décote n'a pas de seuil dans la loi : elle s'annule d'elle-même (code M : DEC11).
    decote: { seul: 897, couple: 1483, taux: 0.4525 }, // CGI art. 197 I 4 a ; code M 2025 (SEUIL_DECOTE1/2)
    // Dons aux organismes d'aide aux personnes (7UD, 7VA) : 75 % dans la limite de 1 000 €, porté à 2 000 € avec
    // les dons du 14.10 au 31.12.2025 (7UQ) — CGI art. 200-1 ter ; code M 2025 (BAALIM, PLAF_REDREPAS, PLAF_REDREPAS2)
    dons75: { taux: 0.75, plafond: 1000, plafondFinAnnee: 2000 },
    // Plafond d'épargne retraite ouvert par les revenus de l'année : 10 % du plafond de la Sécurité sociale (PASS) au moins, de 8 fois
    // ce plafond au plus — CGI art. 163 quatervicies ; PASS 2025 : 47 100 € ; code M 2025 (LIM_PERPMIN, LIM_PERPMAX)
    epargneRetraite: { taux: 0.10, min: 4710, max: 37680, impatries: 4 },
  },
  2027: {
    ...COMMUNS,
    revenus: 2026,
    // Loi de finances pour 2027 (« LF 2027 ») : texte définitif n° 413 du 18.12.2026, numéros d'articles de ce texte.
    // Pas encore promulguée au 22.12.2026 : passer à false après la décision du Conseil constitutionnel et la parution au JO.
    provisoire: true,
    // Le simulateur officiel 2027 calcule encore avec les paramètres de 2026 (constaté le 26.12.2026) : retirer dès sa mise à jour.
    officielEnRetard: true,
    bareme: [
      [0, 11855, 0],
      [11855, 30230, 0.11],
      [30230, 86438, 0.30],
      [86438, 185919, 0.41],
      [185919, Infinity, 0.45],
    ], // LF 2027 art. 2, I-H-1°
    // Pas chiffrés par la loi : indexés comme la 1re tranche de l'art. 2, I-H-1° (11 855 / 11 600), arrondis à l'euro.
    // À confirmer (brochure 2027).
    abattement: { taux: 0.10, min: 520, max: 14875 },
    // Minimum et plafond : même indexation (LF 2027 art. 2, I-F : « dans la même proportion »), 454 → 464, 4 439 → 4 537. À confirmer.
    // Sous-plafond de 1 000 € pour les seules pensions de retraite : LF 2027 art. 7, I. Exception (nonImposable2025) : art. 7, II.
    pensions: { taux: 0.10, min: 464, plafond: 4537, plafondRetraites: 1000 },
    plafondDemiPart: 1847, // LF 2027 art. 2, I-H-2° a
    plafondParentIsole: 4356, // LF 2027 art. 2, I-H-2° b
    plafondDemiPartL: 1103, // LF 2027 art. 2, I-H-2° c
    complementInvalidite: 1841, // LF 2027 art. 2, I-H-2° d
    complementVeuf: 2055, // LF 2027 art. 2, I-H-2° e
    abattementEnfantMarie: 7006, // LF 2027 art. 2, I-G
    // Pas chiffrés par la loi : indexés comme la 1re tranche (11 855 / 11 600) ; seuils arrondis à la dizaine
    // supérieure et abattement à l'euro, comme constaté de 2023 à 2025. À confirmer (brochure 2027).
    abattementPersonnesAgees: { montant: 1442, revenuDouble: 18060, revenuSimple: 29060 },
    decote: { seul: 915, couple: 1513, taux: 0.4525 }, // LF 2027 art. 2, I-H-3°
    // Inchangés par la LF 2027. LF 2026 n° 2026-103 : plafond des dons à 75 % porté à 2 000 € (art. 28) ; dons de 2026 pour
    // la restauration du château de Chambord (7UQ) à 75 % dans la limite distincte de 1 000 € (art. 30).
    dons75: { taux: 0.75, plafond: 2000, chambord: 1000 },
    epargneRetraite: { taux: 0.10, min: 4806, max: 38448, impatries: 4 }, // PASS 2026 : 48 060 € (arrêté du 22.12.2025)
    // Réduction pour frais de scolarité supprimée : LF 2027 art. 3, I-2° (abroge l'art. 199 quater F du CGI)
    reductions: { ...COMMUNS.reductions, scolarite: { college: 0, lycee: 0, superieur: 0 } },
  },
};
