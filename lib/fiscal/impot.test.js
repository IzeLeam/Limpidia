import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculerImpot } from './impot.js';

const calc = (e, millesime = 2026) => calculerImpot(e, millesime);
const r = Math.round;

test('1. seul, 35 000 € de salaires', () => {
  const x = calc({ '1AJ': 35000 });
  assert.equal(r(x.membres[0].deduction), 3500);
  assert.equal(r(x.rni), 31500);
  assert.equal(x.parts, 1);
  assert.equal(r(x.impotBrut), 2554);
  assert.equal(x.decote, 0);
  assert.equal(r(x.impotNet), 2554);
  assert.equal(x.tmi, 30);
});

test('2. couple, 2 enfants, 60 000 € autres revenus', () => {
  const x = calc({ situation: 'M', '0CF': 2, autresRevenus: 60000 });
  assert.equal(x.parts, 3);
  assert.equal(r(x.qf), 20000);
  assert.equal(r(x.impotBareme), 2772);
  assert.equal(r(x.impotReference), 594);
  assert.equal(x.effetPlafonnement, 0);
  assert.equal(r(x.decote), 229);
  assert.equal(r(x.impotNet), 2543);
  assert.equal(x.tmi, 11);
});

test('3. parent isolé, 1 enfant, 100 000 €', () => {
  const x = calc({ '0CF': 1, '0BT': true, autresRevenus: 100000 });
  assert.equal(x.parts, 2);
  assert.equal(r(x.impotBareme), 16208);
  assert.equal(x.plafond, 4262);
  assert.equal(r(x.impotReference), 20539);
  assert.equal(r(x.effetPlafonnement), 4331);
  assert.equal(r(x.impotBrut), 20539);
  assert.equal(x.decote, 0);
  assert.equal(r(x.impotNet), 20539);
  // Code M (res-ser2 PLAFQF, chap-52 WTXMARJ) : QF plafonné → taux marginal sur les parts de base. La spec initiale indiquait 30 %.
  assert.equal(x.tmi, 41);
});

test('4. seul, 13 000 € : décote totale', () => {
  const x = calc({ autresRevenus: 13000 });
  assert.equal(r(x.impotBrut), 154);
  assert.equal(r(x.decote), 154);
  assert.equal(x.impotNet, 0);
});

test('5. seul, 3 000 € de salaires : abattement minimum', () => {
  const x = calc({ '1AJ': 3000 });
  assert.equal(x.membres[0].deduction, 509);
  assert.equal(x.rni, 2491);
  assert.equal(x.impotNet, 0);
});

test('6. seul, 200 000 € de salaires : abattement plafonné', () => {
  assert.equal(calc({ '1AJ': 200000 }).membres[0].deduction, 14555);
});

test('7. case T cochée sans enfant : ignorée', () => {
  const x = calc({ '0BT': true, autresRevenus: 30000 });
  assert.equal(x.parts, 1);
  assert.equal(x.plafond, 0);
});

test('8. couple, 3 enfants : 4 parts, plafond 7 228 €', () => {
  const x = calc({ situation: 'M', '0CF': 3, autresRevenus: 50000 });
  assert.equal(x.parts, 4);
  assert.equal(x.plafond, 7228);
});

test('salaire D2 ignoré si seul', () => {
  assert.equal(calc({ '1BJ': 50000 }).rni, 0);
});

test('non mis en recouvrement entre 0 et 61 €', () => {
  // brut = 5 820 × 11 % = 640,2 ; décote = 897 − 45,25 % × 640,2 = 607,5 ; reste 32,9 €
  const x = calc({ autresRevenus: 17420 });
  assert.ok(x.impotApresDecote > 0 && x.impotApresDecote < 61);
  assert.equal(x.nonRecouvre, true);
  assert.equal(x.impotNet, 0);
});

// --- Capitaux mobiliers ---
test('RCM au PFU : 12,8 % ajoutés après le barème', () => {
  const x = calc({ '1AJ': 35000, '2DC': 1000 });
  assert.equal(r(x.pfu), 128);
  assert.equal(r(x.impotNet), 2554 + 128);
  // Au barème : 600 € (après 40 %) taxés à 30 % → 2 734 €, donc le PFU est plus avantageux.
  assert.equal(r(x.impotAutreOptionRCM), 2734);
});

test('RCM option barème : abattement 40 % et décote, plus avantageux pour un petit revenu', () => {
  const x = calc({ autresRevenus: 13000, '2DC': 1000, '2OP': true });
  assert.equal(x.abattementDividendes, 400);
  assert.equal(x.rni, 13600);
  assert.equal(x.impotNet, 0);
  assert.equal(r(x.impotAutreOptionRCM), 128);
});

// --- Revenus fonciers ---
test('micro-foncier : abattement de 30 %', () => {
  assert.equal(calc({ '4BE': 10000 }).foncierNet, 7000);
});

test('micro-foncier : déficits antérieurs (4BD) imputés après abattement', () => {
  assert.equal(calc({ '4BE': 10000, '4BD': 2000 }).foncierNet, 5000);
});

test('régime réel : déficit sur le revenu global (4BC) et déficit reportable (4BB)', () => {
  const x = calc({ '4BC': 10700, '4BB': 7300, '1AJ': 50000 });
  assert.equal(x.deficitImputable, 10700);
  assert.equal(x.deficitReportable, 7300);
  assert.equal(x.rni, 45000 - 10700);
  // 4BC s'impute d'abord sur un éventuel revenu 4BA
  const y = calc({ '4BA': 1000, '4BC': 3000 });
  assert.equal(y.deficitImputable, 2000);
  assert.equal(y.foncierNet, 0);
});

test('régime réel : déficits antérieurs (4BD) imputés sur le revenu foncier', () => {
  assert.equal(calc({ '4BA': 8000, '4BD': 3000 }).foncierNet, 5000);
  const x = calc({ '4BA': 2000, '4BD': 3000 });
  assert.equal(x.foncierNet, 0);
  assert.equal(x.deficitReportable, 1000);
});

test('revenus fonciers étrangers (4BK) : crédit égal à l\'impôt français', () => {
  // revenu imposable 31 500 + 7 000 ; impôt 4 654 ; crédit 4 654 × 7 000 / 38 500
  assert.equal(calc({ '1AJ': 35000, '4BE': 10000, '4BK': 10000 }).creditRevenusEtrangers, 846);
});

test('revenus exceptionnels (0XX) : système du quotient 4', () => {
  // impôt sur 31 500 : 2 554 ; sur 31 500 + 5 000 : 4 054 ; écart × 4
  const x = calc({ '1AJ': 35000, '0XX': 20000 });
  assert.equal(x.impotQuotient, 6000);
  assert.equal(x.impotBrut, 8554);
  assert.equal(x.rfr, 36500); // le RFR ne retient que le quart
});

test('taux effectif : revenus exonérés (8TI, 4EB) pris en compte pour le taux seulement', () => {
  // impôt sur 41 500 : 5 554, ramené à 31 500 / 41 500
  const x = calc({ '1AJ': 35000, '8TI': 10000 });
  assert.equal(x.impotBrut, 4216);
  assert.equal(x.rfr, 41500);
  const y = calc({ '1AJ': 35000, '4BE': 10000, '4EB': 10000 });
  assert.equal(y.exoneresTauxEffectif, 7000);
  assert.equal(y.impotBrut, 5715); // 6 754 × 38 500 / 45 500
});

test('assurance-vie : abattement de 4 600 € sur 2CH, 2DH, 2VV puis 2WW ; PFU 7,5 % et 12,8 %', () => {
  const x = calc({ '2CH': 3000, '2DH': 1000, '2VV': 2000, '2WW': 5000 });
  assert.equal(x.abattementAssuranceVie, 4600);
  assert.equal(x.rcmBareme, 0);
  assert.equal(x.pfu, 745); // 5 000 × 12,8 % + 1 400 × 7,5 %
  assert.equal(x.creditAssuranceVie, 75); // prélèvement libératoire restitué sur 2DH abattu
  assert.equal(x.rfr, 7400);
  assert.equal(calc({ situation: 'M', '2WW': 10000 }).pfu, 102); // 9 200 € pour un couple
});

test('assurance-vie avant 2017 (2CH) : toujours au barème après abattement', () => {
  const x = calc({ '2CH': 6000 });
  assert.equal(x.rcmBareme, 1400);
  assert.equal(x.revenuBrutGlobal, 1400);
  assert.equal(x.pfu, 0);
});

test('option 2OP : frais puis déficits antérieurs, du plus ancien au plus récent', () => {
  const x = calc({ '2DC': 1000, '2TR': 500, '2CA': 100, '2AA': 200, '2AL': 2000, '2OP': true });
  assert.equal(x.fraisRcm, 100);
  assert.equal(x.deficitRcmImpute, 1000);
  assert.equal(x.rcmBareme, 0);
  assert.equal(x.deficitRcmReportable, 1200);
  // frais supérieurs aux revenus : déficit reportable
  assert.equal(calc({ '2TR': 100, '2CA': 300, '2OP': true }).deficitRcmReportable, 200);
});

test('sans option : ni frais ni déficits imputés, le déficit le plus ancien est perdu', () => {
  const x = calc({ '2TR': 1000, '2CA': 50, '2AA': 500, '2AL': 300 });
  assert.equal(x.pfu, 128);
  assert.equal(x.deficitRcmReportable, 300);
});

test('revenus de structures à régime privilégié (2GO) majorés de 25 %', () => {
  assert.equal(calc({ '2GO': 1000 }).pfu, 160);
});

test('plus-values 3VG : PFU, ou barème avec l\'option', () => {
  const x = calc({ '3VG': 10000 });
  assert.equal(x.pfu, 1280);
  assert.equal(x.rfr, 10000);
  assert.equal(calc({ autresRevenus: 20000, '3VG': 10000, '2OP': true }).revenuBrutGlobal, 30000);
});

test('crédit sur valeurs étrangères (2AB) limité à l\'impôt', () => {
  assert.equal(r(calc({ '1AJ': 35000, '2AB': 300 }).impotNet), 2554 - 300);
  const x = calc({ '1AJ': 35000, '2AB': 5000 });
  assert.equal(x.creditValeursEtrangeres, 2554);
  assert.equal(x.impotNet, 0);
});

test('RFR : produits soumis au prélèvement libératoire et part exonérée des impatriés', () => {
  assert.equal(calc({ '2DM': 100, '2XX': 200, '2VM': 300 }).rfr, 600);
});

// --- Réductions et crédits ---
test('dons : 75 % jusqu\'à 1 000 €, excédent à 66 %', () => {
  const x = calc({ '1AJ': 35000, '7UD': 1500 });
  assert.equal(r(x.reductions), 750 + 330);
  assert.equal(r(x.impotNet), 2554 - 1080);
});

test('réductions limitées à l\'impôt', () => {
  const x = calc({ autresRevenus: 20000, autresReductions: 5000 });
  assert.equal(x.impotApresReductions, 0);
  assert.equal(x.impotNet, 0);
});

test('crédit emploi à domicile : 50 % dans la limite de 12 000 €, remboursable', () => {
  const x = calc({ '1AJ': 35000, '7DB': 20000 });
  assert.equal(x.creditEmploi, 6000);
  assert.equal(r(x.impotNet), 2554 - 6000);
});

test('crédit frais de garde : 3 500 € par enfant de moins de 6 ans', () => {
  const x = calc({ '0CF': 1, '7GA': 5000 });
  assert.equal(x.creditGarde, 1750);
});

test('après crédit, impôt inférieur à 12 € non mis en recouvrement', () => {
  // après décote 445,1 € ; crédit 440 € → reste 5,1 €
  const x = calc({ autresRevenus: 20000, '7DB': 880 });
  assert.equal(x.impotNet, 0);
});

test('dons à 66 % : plafond de 20 % du revenu imposable, excédent reportable', () => {
  const x = calc({ '1AJ': 10000, '7UF': 5000 }); // revenu net 9 000 → plafond 1 800
  assert.equal(x.reductionsCalculees, 1188);
  assert.equal(x.donsReportables, 3200);
  // Les reports passent avant les dons de l'année ; la part non utilisée du plus ancien (7XS) est perdue.
  const y = calc({ '1AJ': 10000, '7XS': 3000, '7UF': 1000 });
  assert.equal(y.reductionsCalculees, 1188);
  assert.equal(y.donsReportables, 1000);
});

test('dons à 75 % : plafond de 2 000 € avec les dons de fin 2025 (7UQ), millésime 2026', () => {
  const x = calc({ '1AJ': 50000, '7UD': 1500, '7UQ': 1500 });
  assert.equal(x.detailReductions.dons75, 1500);
  assert.equal(x.detailReductions.dons66, 660);
});

test('2027 : dons à 75 % jusqu\'à 2 000 €, Chambord (7UQ) jusqu\'à 1 000 €', () => {
  const x = calc({ '1AJ': 50000, '7UD': 2500, '7UQ': 1500 }, 2027);
  assert.equal(x.detailReductions.dons75, 1500);
  assert.equal(x.detailReductions.chambord, 750);
  assert.equal(x.detailReductions.dons66, 660);
});

test('2027 : réduction pour frais de scolarité supprimée (LF 2027 art. 3)', () => {
  assert.equal(calc({ '1AJ': 50000, '0CF': 2, '7EA': 1, '7EC': 1 }, 2027).reductions, 0);
});

test('réductions hébergement, rente-survie, scolarité', () => {
  const x = calc({ '1AJ': 50000, '0CF': 1, '7CD': 12000, '7GZ': 3000, '7EC': 1, '7EB': 1 });
  assert.equal(x.detailReductions.hebergement, 2500);
  assert.equal(x.detailReductions.renteSurvie, 456); // plafond 1 525 + 300
  assert.equal(x.detailReductions.scolarite, 184); // 153 + 61 / 2
});

test('prestation compensatoire : plafond de 30 500 €, proratisé sur le total décidé', () => {
  const pc = (e) => calc({ '1AJ': 80000, ...e }).detailReductions.prestationCompensatoire;
  assert.equal(pc({ '7WN': 40000, '7WO': 40000 }), 7625);
  assert.equal(pc({ '7WN': 10000, '7WO': 61000 }), 1250);
  assert.equal(pc({ '7WP': 8000 }), 2000);
});

test('Loc\'Avantages : loyers × taux de la case, dans la limite de l\'impôt', () => {
  const x = calc({ '1AJ': 80000, '7BK': 10000, '7BO': 2000 });
  assert.equal(x.detailReductions.locAvantages, 2800);
  const y = calc({ '1AJ': 20000, '7AM': 100000 });
  assert.equal(y.detailReductions.locAvantages, y.impotApresDecote);
  assert.equal(y.impotApresReductions, 0);
});

test('crédit cotisations syndicales : 66 %, limite de 1 % des revenus, rien en frais réels', () => {
  assert.equal(calc({ '1AJ': 30000, '7AC': 500 }).creditSyndicats, 198);
  assert.equal(calc({ '1AJ': 30000, '1AK': 5000, '7AC': 500 }).creditSyndicats, 0);
});

test('crédit emploi à domicile : majorations, première année, invalidité, aides déduites', () => {
  assert.equal(calc({ '0CF': 2, '7DB': 20000, '7DR': 1000 }).creditEmploi, 7500);
  assert.equal(calc({ '0CF': 3, '7DB': 20000, '7DR': 1000, '7DQ': true }).creditEmploi, 9000);
  assert.equal(calc({ '7DB': 25000, '7DG': true }).creditEmploi, 10000);
  assert.equal(calc({ '0DA': 1950, '7DB': 20000 }).creditEmploi, 6750);
});

test('crédit garde : résidence alternée à 1 750 €, un seul arrondi', () => {
  assert.equal(calc({ '0CH': 1, '7GE': 2000 }).creditGarde, 875);
  assert.equal(calc({ '0CF': 2, '7GA': 1001, '7GB': 1001 }).creditGarde, 1001);
});

test('crédit PPRT : 40 %, habitation principale plafonnée à 20 000 €', () => {
  assert.equal(calc({ '7WL': 25000, '7WR': 1000 }).creditPprt, 8400);
});

test('plafonnement global des niches à 10 000 €', () => {
  const x = calc({ '1AJ': 35000, '0CF': 1, '7DB': 25000, '7DG': true, '7GA': 3500 });
  assert.equal(x.plafonnementNiches, 1750);
  assert.equal(r(x.impotNet), r(x.impotApresReductions) - 10000);
});

// --- Prélèvement à la source ---
test('solde après prélèvement à la source', () => {
  const x = calc({ '1AJ': 35000, '8HV': 2000 });
  assert.equal(r(x.solde), 554);
  const y = calc({ '1AJ': 35000, '8HV': 3000, '8EA': 100 });
  assert.equal(r(y.solde), 2554 - 3000 + 100);
});

test('taux de PAS du foyer', () => {
  // 2 554 × 31 500 / 31 500 / 35 000 = 7,3 %
  assert.equal(calc({ '1AJ': 35000 }).tauxPAS, 7.3);
  assert.equal(calc({ autresRevenus: 13000 }).tauxPAS, 0);
});

// --- Arrondis du code M ---
test('abattement de 10 % arrondi à l\'euro', () => {
  assert.equal(calc({ '1AJ': 35005 }).membres[0].deduction, 3501);
});

test('décote arrondie, sans seuil explicite', () => {
  // brut 640 € (5 820 × 11 % = 640,2 arrondi) ; décote = arr(897 − 289,6) = 607
  const x = calc({ autresRevenus: 17420 });
  assert.equal(x.impotBrut, 640);
  assert.equal(x.decote, 607);
  assert.equal(x.impotApresDecote, 33);
});

// --- Millésime 2027 (loi de finances pour 2027, provisoire jusqu'à la promulgation) ---
test('2027 : barème revalorisé de 2,2 %', () => {
  const x = calc({ '1AJ': 35000 }, 2027);
  assert.equal(x.provisoire, true);
  assert.equal(x.rni, 31500);
  // (30 230 − 11 855) × 11 % + (31 500 − 30 230) × 30 % = 2 402,25
  assert.equal(x.impotNet, 2402);
});

test('2027 : décote et plafond du quotient familial', () => {
  const x = calc({ situation: 'M', '0CF': 2, autresRevenus: 60000 }, 2027);
  // QF 20 000 : (20 000 − 11 855) × 11 % × 3 = 2 687,85 → 2 688 ; référence 2 parts − 2 × 1 847
  assert.equal(x.impotBareme, 2688);
  assert.equal(x.plafond, 3694);
  // décote = arr(1 513 − 45,25 % × 2 688) = arr(296,68) = 297
  assert.equal(x.decote, 297);
  assert.equal(x.impotNet, 2391);
});

test('situations M et O : imposition commune ; D et C : personne seule', () => {
  assert.equal(calc({ situation: 'O' }).partsBase, 2);
  assert.equal(calc({ situation: 'D' }).partsBase, 1);
});

// --- Lot 1 : état civil (code M 2025, chap-6 et chap-51) ---
test('veuf avec un enfant : 2,5 parts, référence sur 1 part, complément veuf', () => {
  const x = calc({ situation: 'V', '0CF': 1, autresRevenus: 60000 });
  assert.equal(x.parts, 2.5);
  assert.equal(x.partsBase, 1);
  // 3 demi-parts × 1 807 + 2 011
  assert.equal(x.plafond, 5421 + 2011);
  assert.equal(x.impotBareme, 3410);
  // référence 1 part : 11 104 − 7 432 = 3 672
  assert.equal(x.impotNet, 3672);
  assert.equal(x.tmi, 30);
});

test('veuf sans personne à charge : 1 part', () => {
  assert.equal(calc({ situation: 'V' }).parts, 1);
});

test('case L : demi-part plafonnée à 1 079 €', () => {
  const x = calc({ '0AL': true, autresRevenus: 40000 });
  assert.equal(x.parts, 1.5);
  assert.equal(x.plafond, 1079);
  assert.equal(x.impotNet, 5104 - 1079);
});

test('cases L et N : pas de demi-part', () => {
  assert.equal(calc({ '0AL': true, '0AN': true }).parts, 1);
});

test('case P (invalidité) : demi-part et complément de 1 801 €', () => {
  const x = calc({ '0AP': true, autresRevenus: 40000 });
  assert.equal(x.parts, 1.5);
  assert.equal(x.plafond, 1807 + 1801);
});

test('case W (ancien combattant de plus de 74 ans) : demi-part, complément, abattement personnes âgées', () => {
  const x = calc({ '0AW': true, '0DA': 1945, autresRevenus: 20000 });
  assert.equal(x.parts, 1.5);
  assert.equal(x.plafond, 1807 + 1801);
  assert.equal(x.abattementPersonnesAgees, 1411);
  // sans l'âge requis : pas de demi-part
  assert.equal(calc({ '0AW': true, '0DA': 1960 }).parts, 1);
});

test('case S : couple dont un membre a plus de 74 ans', () => {
  const x = calc({ situation: 'M', '0AS': true, '0DA': 1948, '0DB': 1960 });
  assert.equal(x.parts, 2.5);
  assert.equal(x.plafond, 1807 + 1801);
});

test('case G (veuve de guerre) : demi-part', () => {
  assert.equal(calc({ situation: 'V', '0AG': true }).parts, 1.5);
});

test('résidence alternée : quart de part plafonné à 904 €', () => {
  const x = calc({ '0CH': 1 });
  assert.equal(x.parts, 1.25);
  assert.equal(x.plafond, 904);
});

test('résidence alternée avec case T : 1,5 part, plafond 2 131 €', () => {
  const x = calc({ '0CH': 1, '0BT': true });
  assert.equal(x.parts, 1.5);
  assert.equal(x.plafond, 2131);
});

test('couple, 2 enfants et 1 en résidence alternée : 3,5 parts', () => {
  const x = calc({ situation: 'M', '0CF': 2, '0CH': 1 });
  assert.equal(x.parts, 3.5);
  assert.equal(x.plafond, 5421);
});

test('enfant invalide (0CG) et personne invalide sous le toit (0CR)', () => {
  assert.equal(calc({ situation: 'M', '0CF': 1, '0CG': 1 }).parts, 3);
  const x = calc({ '0CR': 1 });
  assert.equal(x.parts, 2);
  assert.equal(x.plafond, 3614 + 1801);
});

test('enfant majeur rattaché (0DJ) compté comme un enfant', () => {
  assert.equal(calc({ '0DJ': 1 }).parts, 1.5);
});

test('enfants mariés rattachés (0DN) : abattement par personne', () => {
  const x = calc({ '0DN': 2, autresRevenus: 30000 });
  assert.equal(x.abattementEnfantsMaries, 13710);
  assert.equal(x.rni, 30000 - 13710);
  assert.equal(x.parts, 1);
});

test('abattement personnes âgées selon le revenu', () => {
  assert.equal(calc({ '0DA': 1955, autresRevenus: 17000 }).abattementPersonnesAgees, 2822);
  assert.equal(calc({ '0DA': 1955, autresRevenus: 20000 }).abattementPersonnesAgees, 1411);
  assert.equal(calc({ '0DA': 1955, autresRevenus: 30000 }).abattementPersonnesAgees, 0);
  assert.equal(calc({ '0DA': 1961, autresRevenus: 17000 }).abattementPersonnesAgees, 0);
  assert.equal(calc({ situation: 'M', '0DA': 1950, '0DB': 1955, autresRevenus: 17000 }).abattementPersonnesAgees, 5644);
});

test('réduction outre-mer : 30 % ou 40 % plafonnés, avant la décote', () => {
  const i = calc({ '1AJ': 35000, residence: 'I' });
  assert.equal(i.reductionOutreMer, 766);
  assert.equal(i.decote, 88);
  assert.equal(i.impotNet, 1700);
  const g = calc({ '1AJ': 35000, residence: 'G' });
  assert.equal(g.reductionOutreMer, 1022);
  assert.equal(g.impotNet, 1328);
  assert.equal(calc({ autresRevenus: 500000, residence: 'I' }).reductionOutreMer, 2450);
});

test('2027 : paramètres d\'état civil de la loi de finances', () => {
  assert.equal(calc({ '0AL': true }, 2027).plafond, 1103);
  assert.equal(calc({ '0AP': true }, 2027).plafond, 1847 + 1841);
  assert.equal(calc({ situation: 'V', '0CF': 1 }, 2027).plafond, 1847 * 3 + 2055);
  assert.equal(calc({ '0DN': 1, autresRevenus: 20000 }, 2027).abattementEnfantsMaries, 7006);
});

// --- Lot 2 : traitements, salaires, pensions, rentes (code M 2025, chap-81, chap-87, chap-88) ---
const mb = (x, i = 0) => x.membres[i];

test('frais réels retenus seulement s\'ils dépassent l\'abattement de 10 %', () => {
  const x = calc({ '1AJ': 30000, '1AK': 4000 });
  assert.equal(mb(x).deduction, 4000);
  assert.equal(mb(x).fraisReels, true);
  assert.equal(x.rni, 26000);
  const y = calc({ '1AJ': 30000, '1AK': 2000 });
  assert.equal(mb(y).deduction, 3000);
  assert.equal(mb(y).fraisReels, false);
});

test('chômage et salaires partagent le même abattement', () => {
  assert.equal(calc({ '1AJ': 10000, '1AP': 5000 }).rni, 13500);
  assert.equal(calc({ '1AP': 3000 }).rni, 2491);
  assert.equal(calc({ '1AA': 4000, '1GF': 6000 }).rni, 9000);
});

test('salaires des personnes à charge : abattement propre', () => {
  const x = calc({ '0CF': 2, '1CJ': 8000, '1DJ': 3000 });
  assert.equal(mb(x, 2).deduction, 800);
  assert.equal(mb(x, 3).deduction, 509);
  assert.equal(x.rni, 7200 + 2491);
});

test('heures supplémentaires : imposables au-delà de 7 500 €, part exonérée dans le RFR', () => {
  const x = calc({ '1AJ': 30000, '1GH': 9000 });
  assert.equal(mb(x).salairesBrut, 31500);
  assert.equal(x.rni, 28350);
  // exonérées seules : RFR = 7 000 − 10 %
  const y = calc({ '1GH': 7000 });
  assert.equal(y.rni, 0);
  assert.equal(y.rfr, 6300);
  // abattement plafonné : quote-part tronquée au centime puis arrondie (XHSUP)
  const z = calc({ '1AJ': 150000, '1GH': 7500 });
  assert.equal(z.rni, 135445);
  assert.equal(z.rfr, 135445 + 6807);
});

test('prime de partage de la valeur : seuil de 3 000 €, doublé avec la case V', () => {
  assert.equal(calc({ '1AJ': 30000, '1AD': 5000 }).rni, 28800);
  assert.equal(calc({ '1AJ': 30000, '1AD': 5000, '1AV': true }).rni, 27000);
});

test('pourboires exonérés : RFR seulement', () => {
  const x = calc({ '1PB': 1000 });
  assert.equal(x.rni, 0);
  assert.equal(x.rfr, 491);
});

test('pensions : 10 % avec minimum par pensionné et plafond par foyer', () => {
  assert.equal(calc({ '1AS': 20000 }).rni, 18000);
  assert.equal(calc({ '1AS': 3000 }).abattementPensions, 454);
  assert.equal(calc({ '1AS': 300 }).rni, 0);
  assert.equal(calc({ '1AS': 50000 }).abattementPensions, 4439);
  const x = calc({ situation: 'M', '1AS': 50000, '1BS': 30000 });
  assert.equal(x.abattementPensions, 4439);
  assert.equal(mb(x).abattementPensions, 2774);
  assert.equal(mb(x, 1).abattementPensions, 1665);
  assert.equal(x.rni, 80000 - 4439);
  // un pensionné au minimum garde son minimum, l'autre reçoit le reliquat
  const y = calc({ situation: 'M', '1AS': 50000, '1BS': 2000 });
  assert.equal(mb(y).abattementPensions, 3985);
  assert.equal(mb(y, 1).abattementPensions, 454);
});

test('pensions alimentaires et d\'invalidité abattues, PER en capital sans abattement', () => {
  assert.equal(calc({ '1AO': 6000 }).rni, 5400);
  assert.equal(calc({ '1AZ': 6000, '1AO': 4000 }).rni, 9000);
  assert.equal(calc({ '1AI': 10000 }).rni, 10000);
});

test('déclarant 2 ignoré pour une personne seule', () => {
  assert.equal(calc({ '1BS': 10000, '1BJ': 10000 }).rni, 0);
});

test('déficit de frais réels imputé sur les pensions', () => {
  assert.equal(calc({ '1AJ': 2000, '1AK': 5000, '1AS': 20000 }).rni, 15000);
});

test('rentes viagères à titre onéreux : fraction selon l\'âge', () => {
  assert.equal(calc({ '1AW': 1000 }).rentes, 700);
  assert.equal(calc({ '1BW': 1001 }).rentes, 501);
  assert.equal(calc({ '1CW': 1000, '1DW': 1000 }).rentes, 700);
  assert.equal(calc({ '1DW': 10000 }).rni, 3000);
});

test('pensions en capital : 7,5 % après abattement de 10 %, dans le RFR', () => {
  const x = calc({ '1AT': 10000 });
  assert.equal(x.prelevementPensionsCapital, 675);
  assert.equal(x.impotNet, 675);
  assert.equal(x.rni, 0);
  assert.equal(x.rfr, 9000);
  assert.equal(calc({ situation: 'M', '1AT': 10000, '1BT': 10000 }).prelevementPensionsCapital, 1350);
  assert.equal(calc({ '1CT': 5000, '1DT': 5000 }).prelevementPensionsCapital, 675);
  // sous le seuil de 61 € : non recouvré
  assert.equal(calc({ '1AT': 800 }).impotNet, 0);
});

test('salaires étrangers avec crédit égal à l\'impôt français', () => {
  const x = calc({ '1AF': 30000 });
  assert.equal(x.rni, 27000);
  assert.equal(x.creditRevenusEtrangers, 1694);
  assert.equal(x.impotNet, 0);
  // la quote-part d'abattement de 1AF reçoit le reste de la répartition
  const y = calc({ '1AJ': 30000, '1AF': 10000 });
  assert.equal(y.impotBrut, 3904);
  assert.equal(y.creditRevenusEtrangers, 976);
  assert.equal(y.impotNet, 2928);
});

test('pensions étrangères avec crédit égal à l\'impôt français', () => {
  const x = calc({ '1AL': 20000 });
  assert.equal(x.creditRevenusEtrangers, 704);
  assert.equal(x.impotNet, 0);
  assert.equal(calc({ '1AM': 20000 }).impotNet, 126);
});

test('revenu fiscal de référence : capitaux mobiliers au PFU ajoutés bruts', () => {
  assert.equal(calc({ '2DC': 1000 }).rfr, 1000);
  assert.equal(calc({ '2DC': 1000, '2OP': true }).rfr, 1000); // abattement de 40 % réintégré, comme le simulateur officiel
});

test('taux de PAS avec des pensions', () => {
  assert.equal(calc({ '1AS': 30000 }).tauxPAS, 5.2);
});

test('2027 : pensions indexées et sous-plafond de 1 000 € pour les retraites (LF 2027 art. 7)', () => {
  assert.equal(calc({ '1AS': 3000 }, 2027).abattementPensions, 464);
  assert.equal(calc({ '1AS': 40000 }, 2027).abattementPensions, 1000);
  assert.equal(calc({ '1AS': 40000 }, 2026).abattementPensions, 4000);
  assert.equal(calc({ '1AS': 40000, '1AO': 20000 }, 2027).abattementPensions, 3000);
  assert.equal(calc({ '1AS': 40000, '1AO': 40000 }, 2027).abattementPensions, 4537);
  assert.equal(calc({ '1AO': 40000 }, 2027).abattementPensions, 4000);
  // Un seul plafond de 1 000 € pour le couple
  assert.equal(calc({ situation: 'M', '1AS': 20000, '1BS': 15000 }, 2027).abattementPensions, 1000);
});

test('2027 : retraités non imposables en 2025, pas de sous-plafond (LF 2027 art. 7, II)', () => {
  assert.equal(calc({ '1AS': 40000, nonImposable2025: true }, 2027).abattementPensions, 4000);
  assert.equal(calc({ '1AS': 60000, nonImposable2025: true }, 2027).abattementPensions, 4537);
});

test('2027 : minimums par pensionné au-delà du sous-plafond, aucune part négative', () => {
  const x = calc({ situation: 'M', '0DJ': 1, '1AS': 40000, '1BS': 3000, '1CS': 3000, '1DS': 3000 }, 2027);
  assert.equal(x.abattementPensions, 1000);
  assert.ok(x.membres.every((m) => m.abattementPensions >= 0));
});

// --- Lot 5 : charges déductibles (code M 2025, chap-7 RBG2/RBL1, res-ser1, chap-perp) ---
test('CSG déductible : retirée du revenu, pas ajoutée au RFR', () => {
  const x = calc({ '1AJ': 30000, '6DE': 1000 });
  assert.equal(x.rni, 26000);
  assert.equal(x.rfr, 26000);
});

test('pensions alimentaires : +25 % avant 2006, plafond par enfant majeur', () => {
  assert.equal(calc({ '1AJ': 30000, '6EL': 8000 }).pensionsAlimentaires, 6855);
  assert.equal(calc({ '1AJ': 30000, '6GI': 6000 }).pensionsAlimentaires, 6855);
  const x = calc({ '1AJ': 30000, '6GI': 4000, '6EM': 8000 });
  assert.equal(x.pensionsAlimentaires, 11855);
  assert.equal(x.rni, 15145);
  // autres pensions : sans plafond légal, majorées si décision avant 2006
  assert.equal(calc({ '1AJ': 30000, '6GP': 4000, '6GU': 10000 }).pensionsAlimentaires, 15000);
});

test('charges limitées au revenu, dans l\'ordre du code M', () => {
  const x = calc({ '1AJ': 10000, '6DE': 500, '6GU': 20000 });
  assert.equal(x.csgDeductible, 500);
  assert.equal(x.pensionsAlimentaires, 8500);
  assert.equal(x.rni, 0);
});

test('déductions diverses et monuments historiques', () => {
  assert.equal(calc({ '1AJ': 30000, '6DD': 1000, '6DG': 2000 }).rni, 24000);
});

test('épargne retraite : dans la limite du plafond saisi, ajoutée au RFR', () => {
  const x = calc({ '1AJ': 50000, '6NS': 5000, '6PS': 4000 });
  assert.equal(x.epargneRetraite, 4000);
  assert.equal(x.rni, 41000);
  assert.equal(x.rfr, 45000);
  assert.equal(calc({ '1AJ': 50000, '6NS': 5000 }).epargneRetraite, 0);
  assert.equal(calc({ '1AJ': 50000, '6RU': 500, '6PU': 300 }).epargneRetraite, 300);
  assert.equal(calc({ '1AJ': 50000, '6NT': 1000, '6PT': 3000 }).epargneRetraite, 0);
});

test('épargne retraite : mutualisation des plafonds du couple (6QR)', () => {
  const base = { situation: 'M', '1AJ': 50000, '1BJ': 20000, '6NS': 5000, '6PS': 4000, '6NT': 1000, '6PT': 3000 };
  assert.equal(calc({ ...base, '6QR': true }).epargneRetraite, 6000);
  assert.equal(calc({ ...base, '6QR': true }).rni, 57000);
  assert.equal(calc(base).epargneRetraite, 5000);
});

test('abattement personnes âgées apprécié après les charges', () => {
  const x = calc({ '0DA': 1955, autresRevenus: 19000, '6DE': 1500 });
  assert.equal(x.rng, 17500);
  assert.equal(x.abattementPersonnesAgees, 2822);
  assert.equal(x.rni, 14678);
});

test('2027 : plafond par enfant majeur (7 006 €, LF 2027 art. 2)', () => {
  assert.equal(calc({ '1AJ': 30000, '6EL': 8000 }, 2027).pensionsAlimentaires, 7006);
});

test('prélèvements sociaux sur revenus fonciers : 9,7 % + 7,5 % du net, seuil de 61 €', () => {
  const micro = calc({ '4BE': 10000 }); // net 7 000
  assert.equal(micro.psCsgCrds, 679);
  assert.equal(micro.psSolidarite, 525);
  assert.equal(micro.prelevementsSociaux, 1204);
  assert.equal(micro.csgDeductibleSuivante, 476);
  // réel : 4BA − 4BB − 4BC − 4BD
  assert.equal(calc({ '4BA': 20000, '4BB': 2000, '4BC': 3000, '4BD': 1000 }).prelevementsSociaux, 1358 + 1050);
  assert.equal(calc({ '4BA': 5000, '4BC': 8000 }).prelevementsSociaux, 0);
  const petit = calc({ '4BE': 300 }); // 20 + 16 < 61
  assert.equal(petit.prelevementsSociaux, 0);
  assert.equal(petit.csgDeductibleSuivante, 0);
});

test('acomptes de prélèvements sociaux (8HX, 8IX) nets des régularisations (8HZ, 8IZ)', () => {
  const x = calc({ '4BE': 10000, '8HX': 1000, '8HZ': 100, '8IX': 50, '8IZ': 80 });
  assert.equal(x.psDejaPayes, 900);
  assert.equal(x.soldePs, 1204 - 900);
  // sous 61 €, rien n'est dû et l'acompte est rendu en entier (simulateur officiel 2026)
  const petit = calc({ '4BE': 300, '8HX': 50 });
  assert.equal(petit.prelevementsSociaux, 0);
  assert.equal(petit.soldePs, -50);
});

test('prélèvements sociaux sur plus-values et rentes viagères : 11,1 % + 7,5 % (simulateur officiel 2026)', () => {
  const x = calc({ '1AJ': 40000, '4BA': 5000, '3VG': 3333, '1CW': 2222 });
  assert.deepEqual([x.psCsgCrds, x.psCsgCrdsMobiliers, x.psSolidarite], [485, 469, 692]);
  assert.equal(calc({ '3VG': 300 }).prelevementsSociaux, 0); // 33 + 23 < 61
  assert.equal(calc({ '3VG': 300, '8HX': 20 }).soldePs, -20);
  assert.equal(calc({ '3VG': 5000 }).csgDeductibleSuivante, 0);
  assert.equal(calc({ '3VG': 5000, '2OP': true }).csgDeductibleSuivante, 340);
});
