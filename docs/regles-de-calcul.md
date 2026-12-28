# Règles de calcul

Millésimes disponibles : **2026** (revenus 2025, paramètres définitifs) et **2027** (revenus 2026, loi de finances pour 2027 adoptée le 18 décembre 2026, provisoire jusqu'à sa promulgation).
Sources : *Brochure pratique IR 2026* (DGFiP), code source officiel du calcul (langage M, `sources2025m_3_11`), [texte définitif n° 413 de la loi de finances pour 2027](https://www.assemblee-nationale.fr/dyn/17/textes/l17t0413_texte-adopte-provisoire.pdf) (« LF 2027 », considéré comme adopté le 18 décembre 2026 ; numéros d'articles de ce texte).
La saisie utilise les codes de cases du simulateur officiel (1AJ, 7UF…) ; voir `docs/plan-simulation-officielle.md`.
Version publique, à garder d'accord avec ce fichier : la page `/comment-on-calcule` (`src/features/methodology` ; ses montants viennent de `parameters.ts`, son texte non).
Paramètres chiffrés : `src/features/tax-engine/parameters.ts`. Logique : `src/features/tax-engine/compute-tax.ts`, une fonction par étape. Tests : à côté.

## Ordre du calcul

| # | Étape | Règle appliquée |
|---|---|---|
| 1 | Salaires | Par personne (déclarants et deux personnes à charge) : salaires, particuliers employeurs, chômage, droits d'auteur, salaires étrangers, part imposable des heures supplémentaires (au-delà de 7 500 €) et de la prime de partage (au-delà de 3 000 €, 6 000 € avec la case V). Abattement 10 % (min 509 €, max 14 555 €) ou frais réels s'ils sont supérieurs. Un déficit de frais réels s'impute sur les autres revenus. |
| 1 | Pensions | Retraites, invalidité, pensions alimentaires, pensions étrangères : 10 % par pensionné, au moins 454 € (sans dépasser la pension), plafond de 4 439 € pour le foyer, réparti entre pensionnés comme dans le code M. Pensions en capital d'un PER ajoutées sans abattement. |
| 1 | Rentes viagères à titre onéreux | Fraction imposable selon l'âge d'entrée en jouissance : 70 % avant 50 ans, 50 % de 50 à 59, 40 % de 60 à 69, 30 % ensuite |
| 1 | Capitaux mobiliers, plus-values | Par défaut PFU, hors barème. Option 2OP : revenus et plus-values au barème. L'option vaut pour tout le foyer et n'est plus irrévocable (LF 2026, art. 126). Détail ci-dessous |
| 1 | Revenus fonciers | Micro-foncier (4BE ≤ 15 000 €) : abattement 30 %, puis déficits antérieurs 4BD. Réel, résultats de la déclaration 2044 : 4BA − 4BB − 4BC − 4BD, dans cet ordre ; l'excédent de 4BC s'impute sur le revenu global. Micro et réel ne se cumulent pas (code M chap-83) |
| 2 | Charges déductibles | Imputées dans cet ordre, chacune dans la limite du revenu restant : CSG déductible (6DE, plus 6,8 % de 2BH + 2DF avec l'option 2OP, dans la limite des revenus de placement : `DDCSG`) ; pensions alimentaires aux enfants majeurs (6GI, 6GJ majorées de 25 %, 6EL, 6EM ; plafond de 6 855 € par enfant, montant de l'art. 196 B) ; autres pensions alimentaires (6GP majorée de 25 %, 6GU), sans plafond ; déductions diverses (6DD) et monuments historiques (6DG) ; épargne retraite (6RS + 6NS… dans la limite du plafond de l'avis 6PS…, plafond du conjoint mutualisable avec 6QR ; avec 6QW, quatre fois le plafond de l'année à la place de 6PS… : `PERPPLAFIMPV`) |
| 2 | Revenu net imposable | Revenus nets − déficit foncier imputable − charges déductibles − abattement personnes âgées ou invalides (seuils appréciés après les charges) − abattement enfants mariés rattachés (0DN × 6 855 €) |
| 3–4 | Barème, quotient familial | Barème 0 / 11 / 30 / 41 / 45 %. Parts et plafonnement transcrits du code M (voir ci-dessous) |
| 4 | Revenus exceptionnels (0XX) | Quotient 4 : 4 × (impôt sur revenu + ⌊0XX ÷ 4⌋ − impôt sur revenu), chaque impôt avec plafonnement du quotient familial, arrondi à l'euro (`RPQ4`, `IQUOTOT1`, `IPQ1001`) |
| 4 | Taux effectif (8TI, 4EA, 4EB) | Impôt calculé sur revenu + exonérés, puis multiplié par (revenu + 0XX) ÷ (revenu + exonérés + 0XX), arrondi (`ID11`) |
| 4 bis | Réduction outre-mer | Résidence I : 30 % de l'impôt brut, max 2 450 € ; G : 40 %, max 4 050 €. Avant la décote |
| 5 | Décote | Forfait (897 € seul, 1 483 € couple en 2026) − 45,25 % de l'impôt brut, arrondie, limitée à l'impôt |
| 6 | Réductions d'impôt | Imputées dans l'ordre du code M, chacune dans la limite de l'impôt restant, non remboursables (voir ci-dessous). |
| 7 | Taux proportionnels | + PFU 12,8 % / 7,5 % sur les capitaux mobiliers et plus-values, un seul arrondi (`ITP`) ; − crédit sur valeurs étrangères (2AB, limité à l'impôt) ; + 7,5 % sur les pensions en capital (1AT…) après abattement de 10 %, les personnes à charge ensemble ; + reprise du plafonnement global des niches ; + reprises de réductions (8TF) |
| 7 | Hauts revenus | CEHR : 3 % du RFR de 250 000 à 500 000 €, 4 % au-delà, seuils doublés pour un couple ; revenus exceptionnels en entier (`REVKIREHR`). CDHR : 20 % du RFR (hors 2DM), limité à 82,5 % de la part au-delà de 250 000 € jusqu'à 330 000 €, moins l'impôt recalculé, 12 500 € pour un couple et 1 500 € par personne à charge (`COTCDH`, `IMPCDHR`). L'impôt recalculé reprend Loc'Avantages, PPRT, les crédits étrangers et ajoute la CEHR (`CDHRRICI`) |
| 7 | Mise en recouvrement | Impôt avant crédits < 61 € → non recouvré, sauf s'il réduit un remboursement de crédits (code M : `IRN8EA`) |
| 8 | Crédits d'impôt | Remboursables (voir ci-dessous). Le crédit égal à l'impôt français couvre aussi sa part des contributions sur les hauts revenus (`BCICHR`, `CICDHRD`), sans remboursement. Après crédit, recouvrement seulement si l'impôt est ≥ 12 €. |
| 9 | Paiement | Solde = impôt net − retenues (8HV, 8IV) − acomptes (8HW, 8IW) + sommes rendues (8HY, 8IY) − acompte 12,8 % sur les RCM + avance de janvier |
| 10 | Prélèvements sociaux | 17,2 % du revenu foncier net (4BC compris) : arr(9,7 % CSG + CRDS) + arr(7,5 % solidarité), non recouvrés sous 61 € (code M : `RDRFPS`, `CSGCTD`, `MPSOL`, `SEUIL_61`). La hausse de CSG de la LFSS 2026 ne vise pas les fonciers. Acomptes 8HX / 8IX déduits, nets des régularisations 8HZ / 8IZ ; sous 61 €, ils sont rendus en entier. Plus-values 3VG et rentes viagères 1AW à 1DW : 11,1 % CSG + CRDS et 7,5 % solidarité (LFSS 2026). CSG déductible l'an prochain (6DE) : 6,8 % des revenus imposés au barème. Placements : dès qu'une des cases 2BH, 2CG, 2DF ou 2DG est remplie, le reste est ajouté à 18,6 % (`RDRCM1`) ; sans aucune, on suppose que la banque a tout prélevé. 2DI : CSG et CRDS seulement. Loyers étrangers avec crédit (4BK, 4BL) : crédit de 17,2 % (`8SGAUTO`) |

## Capitaux mobiliers et plus-values (lot 3)

Code M chap-82. L'abattement assurance-vie (contrats de plus de 8 ans) vaut 4 600 €, 9 200 € pour un couple marié ou pacsé. Il s'impute dans l'ordre 2CH, 2DH, 2VV, 2WW.

| Cases | Sans option (PFU) | Avec l'option 2OP (barème) |
|---|---|---|
| 2DC, 2FU | 12,8 % | Abattement de 40 % |
| 2TS, 2TR, 2TT, 2TQ, 2TZ, 2ZZ, 2VP | 12,8 % | Barème |
| 2GO | 12,8 % sur le montant majoré de 25 % | Barème, majoré de 25 % |
| 2WW | 12,8 % après abattement | Barème après abattement |
| 2VV, 2VO | 7,5 % (2VV après abattement) | Barème |
| 2CH, 2YY, 2VN | Barème (2CH après abattement) | Barème |
| 3VG | 12,8 % | Barème |
| 2CA, 2AA–2AR | Sans effet ; déficits reportés | Frais puis déficits, du plus ancien au plus récent, sur le total au barème |
| 2DH, 2XX, 2VM | Déjà imposés : RFR seulement | Idem |

Avec l'option, des frais supérieurs aux revenus forment un déficit reportable ; le déficit 2AA non imputé est perdu. Le prélèvement libératoire déjà payé sur 2DH est restitué (7,5 %) sur la part couverte par l'abattement, comme un crédit d'impôt (`EPAV`). Le crédit sur valeurs étrangères (2AB) s'impute sur l'impôt PFU compris, sans restitution (`CIRCMAVFT`).

## Réductions et crédits d'impôt (lot 6)

Réductions, dans l'ordre d'imputation (code M : `RREPA`, `RLOCANAH`… `RDONS`, `CRDIE`) :

| Dispositif | Cases | Règle |
|---|---|---|
| Dons aux organismes d'aide aux personnes | 7UD, 7VA, 7UQ | 75 %. Millésime 2026 : base de 1 000 €, portée à 2 000 € avec les dons du 14.10 au 31.12.2025 (7UQ) (`BAALIM`). Millésime 2027 : base de 2 000 € (LF 2026, art. 28). L'excédent passe aux dons à 66 % |
| Château de Chambord (2027) | 7UQ | 75 % jusqu'à 1 000 € (LF 2026, art. 30), excédent aux dons à 66 % |
| Loc'Avantages | 7BK–7BO, 7AK–7AO | Loyers × 15 / 20 / 35 / 40 / 65 % selon la case. La part imputée entre dans le plafonnement des niches |
| Prestation compensatoire | 7WN, 7WO, 7WM, 7WP | 25 % des sommes versées, total décidé plafonné à 30 500 € (proratisation, capital en substitution : `BPRESCOMP`). Le report 7WP remplace le calcul |
| Hébergement en établissement (dépendance) | 7CD, 7CE | 25 %, 10 000 € par personne hébergée |
| Rente-survie, épargne handicap | 7GZ | 25 %, plafond 1 525 € + 300 € par enfant à charge (150 € en résidence alternée) |
| Enfants scolarisés (2026 seulement) | 7EA–7EG | Supprimée dès les revenus 2026 (LF 2027 art. 3, abrogation de l'art. 199 quater F). Millésime 2026 : 61 € (collège), 153 € (lycée), 183 € (supérieur) par enfant, moitié en résidence alternée |
| Dons aux œuvres, partis politiques | 7UF, 7VC, 7UH, reports 7XS–7XY | 66 %. Reports d'abord, puis dons de l'année ; base limitée à 20 % du revenu imposable après charges (`REVDON`). 7UH limité à 15 000 €. Excédent reportable cinq ans ; la part non utilisée de 7XS est perdue |
| Crédit égal à l'impôt français | (1AF, 1AL) | Impôt brut × revenus étrangers nets ÷ revenu imposable |

Crédits, remboursables :

| Dispositif | Cases | Règle |
|---|---|---|
| Cotisations syndicales | 7AC, 7AE, 7AG | 66 % des cotisations, chacune limitée à 1 % des salaires et pensions bruts de la personne ; rien pour qui déduit ses frais réels (`BCOS`) |
| Emploi à domicile | 7DB, 7DR, 7DL, 7DQ, 7DG | 50 % des dépenses nettes des aides. Plafond 12 000 € + 1 500 € par enfant à charge (750 € en résidence alternée), personne rattachée, déclarant de 65 ans ou plus, ascendant APA ; maximum 15 000 €. Première année : 15 000 € et 18 000 €. Invalidité : 20 000 € (`BADCRE`) |
| Garde des moins de 6 ans | 7GA–7GC, 7GE–7GG | 50 %, 3 500 € par enfant (1 750 € en résidence alternée), un seul arrondi sur le total (`RFG1`) |
| Travaux PPRT | 7WL, 7WR | 40 % ; habitation principale limitée à 20 000 € |

**Plafonnement global des niches** (CGI art. 200-0 A, code M `AVPLAF13A`) : Loc'Avantages imputé + crédit emploi à domicile + crédit garde, au-delà de 10 000 €, est repris dans l'impôt avant crédits.

**Revenu fiscal de référence** (code M : `REVKIRE`) : revenu net imposable + revenus exonérés retenus pour le taux effectif + quart des revenus exceptionnels (`QUOKIRE` ; le montant total ne sert qu'à la CEHR) + abattement de 40 % sur les dividendes au barème + bases du PFU (capitaux mobiliers après abattement assurance-vie, plus-values 3VG) + produits déjà soumis au prélèvement libératoire (2DH, 2XX, 2VM) + part exonérée des impatriés (2DM) + pensions en capital nettes + épargne retraite déduite + part exonérée des heures supplémentaires, de la prime de partage et des pourboires, nette de sa quote-part d'abattement (`XHSUP`, `XPRIM`, `XPOUR`).

**Taux de prélèvement à la source du foyer** (BOI-IR-PAS-20-20-10), appliqué à partir de septembre :
impôt après décote × (revenus nets dans le champ du PAS ÷ total des revenus nets) ÷ revenus dans le champ du PAS (salaires avant abattement, pensions alimentaires et fonciers nets). Il est de 0 % si le foyer n'est pas imposable.

## Parts et plafonnement du quotient familial (lot 1)

Transcription littérale du code M 2025 (chap-6 règles 601000 à 601120, chap-51 règles 511350 à 511370) dans `computeShares()` (`steps/household-shares.ts`).

| Situation | Parts | Plafond de l'avantage (2026) |
|---|---|---|
| Couple (M, O) | 2 | — |
| Personne seule (C, D, V) | 1 | — |
| 1er et 2e enfant (0CF, 0DJ) ou personne invalide sous le toit (0CR) | + 0,5 chacun | 1 807 € par demi-part |
| À partir du 3e | + 1 chacun | 1 807 € par demi-part |
| Résidence alternée (0CH) | quarts de part | 904 € par quart |
| Enfant invalide (0CG, 0CI), personne 0CR, déclarant invalide (0AP, 0AF) | + 0,5 (0,25 pour 0CI) | 1 807 € + complément 1 801 € |
| Case T avec personne à charge, hors veuvage | + 0,5 (0,25 ou 0,5 en alternée seule) | 4 262 € pour la 1re part d'enfant |
| Veuf avec personne à charge | 2 parts de base | 1 807 € par demi-part + complément 2 011 € |
| Cases L, W, G sans personne à charge | + 0,5 (L annulée par N) | L : 1 079 € ; W, G : 1 807 € + 1 801 € |
| Case S (couple, un membre de plus de 74 ans) | + 0,5 | 1 807 € + 1 801 € |

L'impôt de référence est calculé sur 1 part (personne seule, veuf compris) ou 2 parts (couple), puis diminué du plafond et des compléments.
Les cases réservées aux couples (0AF, 0AS, 0DB) ou aux personnes seules (0BT, 0AL, 0AN, 0AW, 0AG) sont ignorées dans l'autre situation, comme dans le formulaire officiel. Le décès du conjoint dans l'année (case 0AZ) n'est pas géré.

**Abattement personnes âgées ou invalides** (art. 157 bis) : par déclarant de 65 ans au 31 décembre (année de naissance 0DA, 0DB) ou invalide (0AP, 0AF), 2 822 € si le revenu net global ne dépasse pas 17 670 €, 1 411 € jusqu'à 28 430 € (revenus 2025).

## Arrondis (repris du code M)

| Étape | Arrondi | Référence code M |
|---|---|---|
| Abattement de 10 % sur salaires | 10 % arrondi à l'euro, puis bornes | `TPS10`, `DFN`, `10MINS` (chap-81) |
| Revenu imposable | arrondi à l'euro avant division par les parts | `QF011 = arr(RB01) / NBPT` (chap-52) |
| Impôt au barème, impôt de référence | droits par part × parts, arrondis à l'euro | `IS011`, `IS021` (chap-51) |
| Décote | arrondie à l'euro, **sans seuil explicite** : elle s'annule d'elle-même | `DEC11` (chap-4) |
| Réductions, crédits, PFU | arrondis à l'euro par dispositif | `CIADCRE` (chap-3) |

`arr()` = arrondi à l'euro le plus proche.

**Taux marginal** : calculé sur le quotient des parts de base quand le quotient familial est plafonné (code M : `PLAFQF`, `WTXMARJ`). Le cas 3 de la spécification initiale donne donc 41 % et non 30 %.

## Millésime 2027 (provisoire)

| Paramètre | 2026 | 2027 | Source 2027 |
|---|---|---|---|
| Tranches | 11 600 / 29 579 / 84 577 / 181 917 | 11 855 / 30 230 / 86 438 / 185 919 | LF 2027 art. 2, I-H-1° |
| Plafond par demi-part | 1 807 | 1 847 | Art. 2, I-H-2° a |
| Parent isolé (case T) | 4 262 | 4 356 | Art. 2, I-H-2° b |
| Décote seul / couple | 897 / 1 483 | 915 / 1 513 | Art. 2, I-H-3° |
| Demi-part case L | 1 079 | 1 103 | Art. 2, I-H-2° c |
| Complément invalidité / veuf | 1 801 / 2 011 | 1 841 / 2 055 | Art. 2, I-H-2° d et e |
| Abattement enfant marié rattaché | 6 855 | 7 006 | Art. 2, I-G |
| Abattement 10 % min / max | 509 / 14 555 | 520 / 14 875 | **Déduit** par indexation (11 855 / 11 600), à confirmer |
| Abattement pensions min / plafond | 454 / 4 439 | 464 / 4 537 | **Déduit** : indexation « dans la même proportion » que la 1re tranche (art. 2, I-F), à confirmer |
| Plafond pension alimentaire par enfant majeur | 6 855 | 7 006 | Art. 2, I-G (même montant que l'abattement enfant marié) |
| Sous-plafond pensions de retraite | — | 1 000 par foyer | Art. 7, I. Appliqué à la part des retraites dans l'abattement de chacun : interprétation, le code M 2026 n'est pas publié |
| Abattement personnes âgées : montant, seuils | 1 411 ; 17 670 / 28 430 | 1 442 ; 18 060 / 29 060 | **Déduit** : même indexation, seuils arrondis à la dizaine supérieure comme de 2023 à 2025, à confirmer |
| Réduction pour frais de scolarité | 61 / 153 / 183 | supprimée | Art. 3, I-2° |
| Dons à 75 % ; Chambord | 1 000 (2 000 avec 7UQ) ; — | 2 000 ; 1 000 | LF 2026 art. 28 et 30, non modifiés par la LF 2027 |

**Retraités non imposables en 2025** (LF 2027 art. 7, II) : pour les revenus 2026 seulement, l'abattement reste celui des revenus 2025, sans sous-plafond de 1 000 €, pour les foyers qui ont perçu une retraite en 2025 et dont l'impôt 2025 était inférieur à 61 €. L'application ne connaît pas cet impôt : case `notTaxable2025`, sans code officiel. On garde alors le minimum et le plafond indexés (464 / 4 537) ; une lecture littérale donnerait 454 / 4 439, à confirmer.

**Relu le 28 décembre 2026** face au texte n° 413, en y cherchant chaque article du CGI utilisé par le moteur : les montants fixés par la loi sont ceux du tableau. Les autres mentions ne changent pas le calcul (crédit d'impôt PPRT prolongé jusqu'en 2029), sauf l'assurance-vie : l'abattement et le taux de 7,5 % sont retirés à certains contrats atypiques (CGI art. 125-0 A et 122), cas non repris. La loi de financement de la Sécurité sociale pour 2027 (texte n° 412) ne change aucun des taux de prélèvements sociaux utilisés.

**À faire à la promulgation** : vérifier la décision du Conseil constitutionnel et le texte du Journal officiel, renuméroter les articles si besoin, puis passer `provisional` à `false` dans `parameters.ts` (textes à adapter : `taxYear` dans `src/features/tax-form/form-texts.ts`, README, ce fichier).

## Ajouter une année

1. Une entrée dans `src/features/tax-engine/parameters.ts`, **pas avant le 1er janvier** : l'accès Plus suit l'année la plus récente (vérifié par `tax-years.test.ts`).
2. Les textes propres à une année : `src/features/tax-form/form-texts.ts`, `src/features/guide/questions/income.ts` (question sur l'impôt 2025), `src/features/billing/terms-of-sale.ts` (dates de la campagne).
3. La page « Comment on calcule » : `src/features/methodology/tax-years.ts`, puis relire ses textes et `sources.ts`.
4. Le tableau du millésime dans ce fichier, puis la comparaison avec le simulateur officiel quand il applique les nouvelles règles.

## Simplifications connues

- Prélèvements sociaux des placements : si 2BH, 2CG, 2DF et 2DG sont vides, on suppose que tout est prélevé, alors que le simulateur officiel ajoute 18,6 %.
- CEHR sans le lissage de l'art. 223 sexies II : il demande le RFR des deux années précédentes. Acompte de CDHR de décembre non saisi (case absente du modèle simplifié).
- Chambord (2027) : plafond de 1 000 € distinct de celui de 7UD et arrondi séparé, lus dans la loi ; le code M 2026 n'est pas publié.
- Dons pour l'hôtel de ville de Limoges (LF 2027 art. 8 : 75 % jusqu'à 1 000 €, versements du 23.10.2026 au 30.4.2027) : pas de case connue, non repris ; à saisir dans « Autres réductions d'impôt ».
- Indemnités journalières (LF 2027 art. 2, I-C et D) : celles d'une affection de longue durée deviennent imposables à 50 %, celles d'accident du travail en totalité. La case 1AJ reçoit le montant imposable, sans calcul de l'application.
- Indemnités de rupture (LF 2027 art. 2, I-B) et frais de trajet pris en charge par l'employeur (art. 2, III) : même principe, seul le montant imposable est saisi.
- Grille du taux neutre de prélèvement à la source (LF 2027 art. 2, I-İ, CGI art. 204 H) : non utilisée par l'application.
- Loc'Avantages, conventions de 2026 (7AK à 7AO) : mêmes taux que 7BK à 7BO, imprimés sur le formulaire.
- Travaux PPRT : dépenses des années antérieures non saisies, le plafond de 20 000 € est entier.
- Reports de prestation compensatoire et de dons pour l'année suivante : seul l'excédent de dons est affiché.
- Bornes de recharge (7ZQ à 7ZT) et équipements d'aide aux personnes (7WI à 7WK) : rubriques sans case dans le simulateur 2027, non reprises.
- Revenus fonciers : la limite de 10 700 € (21 400 € pour certains travaux de rénovation énergétique) s'applique dans la déclaration 2044 ; 4BC est repris tel quel, comme dans le code M. Déficits restant à reporter affichés sans l'expiration des plus anciens.
- Taux effectif : les revenus exonérés sont ajoutés au revenu imposable, alors que le code M recalcule tout le revenu ; l'écart n'apparaît que si un abattement dépend du revenu (personnes âgées). La case 8TI n'est pas appliquée par le code M lui-même (traitement administratif) : on applique la règle légale.
- Taux de PAS : l'impôt dû sur les revenus exceptionnels n'en est pas encore retiré (lot 7).
- « Autres revenus » traités comme hors champ du PAS.
- Crédit égal à l'impôt français : l'administration exige en 8TK le total exact de 1AF…, 1AL…, 4BK et 4BL. Laissée vide, elle est reportée pour l'utilisateur (`foreignIncomeWithCredit`) ; le calcul accorde toujours le crédit. Pour les loyers, sa base ignore les déficits antérieurs (`REGCIAUTO`). Les rentes 1AR n'y entrent pas, comme dans le code M 2025.
- Épargne retraite : le plafond affiché pour l'an prochain est celui qu'ouvrent les revenus de l'année (moins 6OS…, 6QS…) ; le simulateur officiel y ajoute la part non utilisée de 6PS…, sans tenir compte de son expiration. Sans plafond saisi en 6PS…, aucune déduction, comme dans le simulateur officiel.
- Pensions alimentaires : plafond doublé pour un enfant majeur marié ou chargé de famille non géré (cases absentes du modèle simplifié).
- Cases saisies et reportées, sans effet sur l'impôt affiché (vérifié sur le simulateur officiel) : naissances des personnes à charge (0F0…), 1HK à 1HQ, 4BN, 2UU, 2TU à 2TY, 2VQ à 2VU, 3VH, 8UT.
- Capitaux mobiliers : pas d'abattement pour durée de détention sur 3VG (case 3SG absente du modèle simplifié).

## Comparaison avec le simulateur officiel (26 et 27 décembre 2026)

224 foyers inventés, envoyés un par un au simulateur officiel : 109 choisis pour couvrir les règles, 115 tirés au hasard (cases et montants) en trois séries. Écart restant connu : les prélèvements sociaux sur les placements quand 2BH, 2CG, 2DF et 2DG sont vides (nous supposons que la banque les a retenus). Les dossiers que le site refuse donnent un avertissement sous la case (`notices`, dans `src/features/tax-form`). Les réponses 2026 sont gardées dans `src/features/tax-form/official-2026.json` et vérifiées à chaque passage des tests.
Le simulateur officiel « 2027 » répond encore avec les paramètres de 2026 (barème, abattement des pensions) : ses montants ne peuvent pas valider le millésime 2027 avant sa mise à jour. À refaire à ce moment-là, puis retirer `officialSiteTaxYear` de `parameters.ts` et mettre à jour la page « Comment on calcule ».
