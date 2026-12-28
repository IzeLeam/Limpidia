# Simulateur officiel « modèle simplifié » : sources et inventaire des cases

Cible : <https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/simplifie/index.htm>
Intitulé officiel : *Calcul de l'impôt 2027 sur les revenus 2026, modèle simplifié* (`Millesime = 2026` dans `calc_data.js`).
Le calcul officiel est fait côté serveur : la page envoie le formulaire, le JavaScript ne fait que des contrôles de saisie. Il faut donc reconstruire les règles nous-mêmes.

> **Document d'archive**, écrit avant le développement (décembre 2026) pour choisir les cases à reprendre. L'état des cases n'est plus tenu à jour ici : le code (`src/features/tax-form/boxes.ts`) et [regles-de-calcul.md](regles-de-calcul.md) font foi.

Chaque case officielle y est rattachée à sa règle, à ses paramètres et à son état dans l'application. Les règles retenues sont détaillées dans `docs/regles-de-calcul.md`.

---

## 1. Statut des paramètres 2027

- **Mise à jour du 22 décembre 2026** : la loi de finances pour 2027 est considérée comme adoptée depuis le 18 décembre (texte n° 413), sans décision du Conseil constitutionnel ni promulgation à ce jour. Les montants intégrés et leurs articles sont dans `docs/regles-de-calcul.md` ; ceux du PLF cités ci-dessous sont périmés.
- Le barème 2027 dépend de la **loi de finances pour 2027**. Au 7 décembre 2026, seul le **PLF 2027** est connu : revalorisation de 2,1 % (première tranche à 11 844 €). Il propose aussi de réduire le plafond de l'abattement de 10 % sur les pensions à 3 000 € par foyer, contre 4 439 €. Le texte n'est pas encore adopté.
- Le simulateur officiel en ligne applique donc des paramètres **provisoires**. À vérifier : le texte définitif publié au Journal officiel (habituellement fin décembre), puis la brochure pratique IR 2027 (avril 2027).
- **Décision (7 décembre 2026)** : l'application vise la **déclaration des revenus 2026, faite en 2027** (millésime `2027`). Ses paramètres portent un drapeau `provisoire: true`, affiché dans l'interface, jusqu'à la publication de la loi de finances 2027. Depuis le 22 décembre 2026, un dossier porte toujours sur la saison en cours ; le millésime `2026` ne sert plus qu’à la démonstration de l’accueil et aux tests.

## 2. Sources de référence (ordre de priorité)

| Source | Usage | Lien |
|---|---|---|
| Code source officiel du calcul (langage M, DGFiP) | Règle exacte de chaque case. Dernière version publiée : `sources2025m_3_11` (revenus 2025). Fichiers `chap-*.m` par chapitre, `tgvI.m` pour les variables. | <https://gitlab.adullact.net/dgfip/impots-nationaux-revenu-patrimoine-particuliers/calculette-ir> |
| Brochure pratique IR (DGFiP) | Explications, montants par année, aide-mémoire | <https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2026/pdf_integral/Brochure-IR-2026.pdf> |
| Algorithme de l'avis d'impôt (open data DGFiP) | Ordre des lignes de l'avis, libellés des résultats | <https://www.impots.gouv.fr/sites/default/files/media/8_transverse/open_data/ir_ifi/algorithme_ir.pdf> |
| Simulateur officiel 2027 | Inventaire des cases et des libellés ; quelques comparaisons lancées à la main sur des foyers inventés (décision du 26 décembre 2026). Jamais appelé par l'application ni par les tests. | URL ci-dessus |
| CGI (Légifrance), BOFiP | Texte de loi et doctrine en cas de doute | <https://www.legifrance.gouv.fr>, <https://bofip.impots.gouv.fr> |
| Loi de finances 2027 | Paramètres 2027, provisoires jusqu'à la promulgation | [Texte définitif n° 413](https://www.assemblee-nationale.fr/dyn/17/textes/l17t0413_texte-adopte-provisoire.pdf) |

Règle de travail : un paramètre n'entre dans `src/features/tax-engine/parameters.ts` qu'avec sa source (article ou page de brochure) en commentaire.

## 3. Ordre du calcul cible

| # | Étape | Rubriques concernées |
|---|---|---|
| 1 | Revenus catégoriels nets, par membre du foyer | Salaires, pensions, rentes, RCM au barème, plus-values au barème, fonciers |
| 2 | Revenu brut global | Somme − déficits (fonciers 4BC, RCM antérieurs) |
| 3 | Revenu net global puis revenu net imposable | − charges déductibles (CSG 6DE, pensions alimentaires, PER) − abattements spéciaux (personnes âgées, enfants mariés rattachés 0DN) |
| 4 | Nombre de parts | État civil, personnes à charge, demi-parts spéciales |
| 5 | Impôt au barème | Quotient familial + revenus exceptionnels (0XX, système du quotient) + taux effectif (8TI, 4EA/4EB, 1AF…) |
| 6 | Plafonnement du quotient familial | Plafonds généraux et spécifiques (T, L, invalidité, anciens combattants) |
| 7 | Réduction outre-mer | Lieu de résidence (30 % ou 40 %, plafonnée) |
| 8 | Décote | |
| 9 | Réductions d'impôt | Dons, scolarité, EHPAD, prestation compensatoire, Loc'Avantages, rente-survie… |
| 10 | Impositions à taux proportionnel | PFU 12,8 % (RCM, plus-values), 7,5 % (assurance-vie, pensions en capital 1AT), PER en capital |
| 11 | Plafonnement global des niches | Réductions et crédits concernés |
| 12 | Seuil de mise en recouvrement | 61 € avant crédits, 12 € après |
| 13 | Crédits d'impôt | Emploi à domicile, garde, cotisations syndicales, PPRT, PFNL 2CK, crédits étrangers 2AB / 8TK |
| 14 | Contributions sur hauts revenus (CEHR, CDHR) | Selon le revenu fiscal de référence |
| 15 | Prélèvements sociaux | Sur RCM, plus-values, fonciers, si retenu |
| 16 | Paiement | Retenues et acomptes payés (8HV…), régularisations (8HY…), avance 8EA → solde |
| 17 | Indicateurs | RFR, taux moyen, taux marginal, taux de PAS du foyer et individualisés |

## 4. Inventaire des rubriques

Légende du statut actuel de l'app : ✅ fait · ◐ partiel · ✗ à faire. Priorité : **P1** courant, **P2** fréquent, **P3** rare.

### 4.1 État civil

| Cases | Objet | Règle / paramètres à rechercher | Réf. CGI | Statut | Prio |
|---|---|---|---|---|---|
| Situation M, O, C, D, V | Imposition commune ou seule | M/O = 2 parts ; V avec personne à charge = 2 parts | 194 | ✅ | P1 |
| Résidence M, I, G | Réduction outre-mer | 30 % plafonnée à 2 450 € ou 40 % plafonnée à 4 050 € (code M), avant la décote | 197 I 3 | ✅ | P2 |
| 0DA, 0DB | Années de naissance | Abattement personnes âgées de plus de 65 ans (2 822 € ou 1 411 € selon le revenu, revenus 2025) ; conditions de 74 ans pour W/S ; majoration emploi à domicile au lot 6 | 157 bis | ✅ | P1 |
| 0BT | Case T, parent isolé | Demi-part, plafond 4 262 € (2025) | 194, 197 | ✅ | — |
| 0AL, 0AN | Cases L et N : enfant élevé seul | Demi-part plafonnée à 1 079 € (2025). N exclut la demi-part si l'on ne vit pas seul | 195-1 a, b, e | ✅ | P2 |
| 0AP, 0AF | Invalidité d'un déclarant | Demi-part chacun, plafond 1 807 € + complément 1 801 € | 195-1 c, d | ✅ | P2 |
| 0AW, 0AS, 0AG | Anciens combattants, veuve de guerre | Demi-part, conditions d'âge | 195-1 f, 195-6 | ✅ | P3 |
| 0CF + années 0F0–0F5 | Enfants mineurs à charge | Parts faites ; années de naissance saisies, sans effet sur l'impôt | 194, 196 | ✅ | P1 |
| 0CG + 0G0–0G2 | Enfants invalides | Demi-part supplémentaire chacun | 195-2 | ✅ | P2 |
| 0CH, 0CI + années | Résidence alternée | Quart de part ; plafond QF divisé par 2 | 194 I | ✅ | P1 |
| 0CR + années | Personne invalide vivant sous le toit | Part + demi-part invalidité | 196 A bis | ✅ | P3 |
| 0DJ | Enfants majeurs célibataires rattachés | Comptent comme des enfants pour les parts | 6-3, 196 B | ✅ | P1 |
| 0DN | Enfants mariés ou chargés de famille rattachés | **Abattement** par personne rattachée (6 855 € en 2025), pas de part | 196 B | ✅ | P2 |

### 4.2 Traitements et salaires (par membre : déclarant 1, déclarant 2, personnes à charge 1 et 2)

| Cases | Objet | Règle / paramètres | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 1AJ–1DJ | Salaires | Abattement 10 % par personne (min/max), ou frais réels | 83-3° | ✅ | P1 |
| 1AA–1DA | Salariés de particuliers employeurs | Même traitement ; distinction utile pour le PAS | | ✅ | P2 |
| 1GA–1JA | Abattement assistants maternels, journalistes | Montant exonéré déduit ; retenu pour le taux de PAS | 80 sexies, 81-1° | ✅ | P3 |
| 1GH–1JH | Heures supplémentaires exonérées | Exonérées jusqu'à un plafond (7 500 €) ; entrent dans le **RFR** | 81 quater | ✅ | P2 |
| 1PB–1PE | Pourboires exonérés | RFR uniquement | 81 | ✅ | P3 |
| 1AD–1DD, 1AV–1DV | Prime de partage de la valeur | Exonération sous conditions, seuil majoré (case V) ; RFR | | ✅ | P3 |
| 1GF–1JF | Droits d'auteur, fonctionnaires chercheurs | Salaires soumis à acomptes (PAS) | | ✅ | P3 |
| 1AP–1DP | Chômage, préretraite | Même catégorie que les salaires (abattement commun) | 79 | ✅ | P1 |
| 1AK–1DK | Frais réels | Remplacent l'abattement de 10 % pour la personne concernée | 83-3° | ✅ | P1 |
| 1AF–1DF | Salaires étrangers avec crédit égal à l'impôt français | Imposables, puis crédit égal à l'impôt correspondant | Conventions | ✅ | P3 |
| 1AG–1DG | Autres salaires étrangers | Imposables comme les salaires | | ✅ | P3 |

### 4.3 Pensions, retraites, rentes

| Cases | Objet | Règle / paramètres | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 1AS–1DS | Pensions de retraite | Abattement 10 % : minimum par pensionné, **plafond par foyer** (4 439 € ; 1 000 € pour les retraites, LF 2027 art. 7) | 158-5 a | ✅ | P1 |
| 1AT–1DT | Pensions en capital | Prélèvement libératoire 7,5 % après abattement 10 % | 163 bis | ✅ | P3 |
| 1AI–1DI | PER, sortie en capital | Ajoutée sans abattement (code M : PRNNV) | 158-5 b quinquies | ✅ | P3 |
| 1AZ–1DZ | Pensions d'invalidité | Comme les pensions | | ✅ | P2 |
| 1AO–1DO | Pensions alimentaires perçues | Comme les pensions (abattement 10 %) | | ✅ | P2 |
| 1AL, 1AM… | Pensions étrangères | Comme 1AF / 1AG | | ✅ | P3 |
| 1HK… | Fin de perception en 2027 | Saisies ; effet sur les acomptes PAS uniquement | | ✅ | P3 |
| 1AW–1DW | Rentes viagères à titre onéreux | Fraction imposable selon l'âge d'entrée en jouissance (70 / 50 / 40 / 30 %) | 158-6 | ✅ | P2 |
| 1AR–1DR | Rentes étrangères | Même fraction selon l'âge ; pas de crédit automatique dans le code M 2025 | | ✅ | P3 |

### 4.4 Revenus des valeurs et capitaux mobiliers

| Cases | Objet | Règle / paramètres | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 2DC, 2FU | Dividendes | Abattement 40 % si 2OP | 158-3-2° | ✅ | P1 |
| 2TS, 2GO, 2TR, 2TT, 2TQ | Autres revenus distribués, intérêts | Sans abattement ; 2GO majoré de 25 % (`MAJREV`) | 158-7 | ✅ | P1 |
| 2TZ | PER, produits en sortie en capital | PFU ou barème | | ✅ | P3 |
| 2TU–2TY | Pertes sur prêts participatifs | Sans effet dans le code M 2025 (`REPRCM2TU` calculé mais inutilisé) : non reprises | 125-00 A | — | P3 |
| 2DH, 2CH, 2VV, 2WW, 2XX, 2YY, 2ZZ | Assurance-vie | Abattement 4 600 / 9 200 € imputé sur 2CH, 2DH, 2VV puis 2WW ; 7,5 % ou 12,8 % ; 2CH, 2YY toujours au barème ; 2DH, 2XX dans le RFR, prélèvement libératoire de 2DH restitué sur la part abattue. 2UU (total à répartir) sans effet dans le code M : non repris | 125-0 A, 200 A | ✅ | P2 |
| 2VM–2VP | Gains de cession de contrats | 2VN au barème, 2VO à 7,5 %, 2VP à 12,8 %, 2VM dans le RFR. Moins-values 2VQ–2VU sans effet dans le code M : non reprises | | ✅ | P3 |
| 2OP | Option pour le barème | Globale, révocable depuis la LF 2026 | 200 A | ✅ | — |
| 2CA | Frais déductibles | Seulement avec l'option ; l'excédent forme un déficit reportable | | ✅ | P3 |
| 2AA–2AR | Déficits RCM antérieurs | Imputés avec l'option, du plus ancien au plus récent ; 2AA non imputé est perdu | | ✅ | P3 |
| 2DM | Impatriés | Part exonérée, ajoutée au RFR | 155 B | ✅ | P3 |
| 2CG, 2BH, 2DF, 2DG, 2DI | Bases des prélèvements sociaux | Le reste non prélevé est ajouté si l'une des cases est remplie ; 2BH et 2DF ouvrent la CSG déductible avec 2OP | | ✅ | P2 |
| 2AB | Crédits d'impôt étrangers | Imputé sur l'impôt, PFU compris, non remboursable (`CIRCMAVFT`) | | ✅ | P3 |
| 2CK | Acompte de 12,8 % déjà versé | Crédit remboursable | | ✅ | — |

### 4.5 Plus-values mobilières

| Cases | Objet | Règle | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 3VG, 3VH | Plus-value nette, moins-value | 3VG : PFU 12,8 % ou barème si 2OP, dans le RFR. 3VH sans effet sur l'impôt de l'année : non reprise | 150-0 A, 200 A | ✅ | P2 |

### 4.6 Revenus fonciers

| Cases | Objet | Règle | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 4BE (+ 4BK) | Micro-foncier | Abattement 30 %, plafond 15 000 € | 32 | ✅ | — |
| 4BA (+ 4BL) | Réel : résultat net (déclaration 2044) | Saisie du résultat, comme le simulateur officiel ; anciens dossiers convertis. 4BK et 4BL nets entrent dans la base du crédit égal à l'impôt français et sortent du taux de PAS | 28-31 | ✅ | P1 |
| 4BB, 4BC, 4BD | Déficits | 4BA − 4BB − 4BC − 4BD dans cet ordre ; l'excédent de 4BC s'impute sur le revenu global ; 4BD aussi sur le micro-foncier (code M chap-83) | 156-I-3° | ✅ | P1 |

Autres paramètres 2027 de la loi de finances (art. 2) : abattement par enfant marié rattaché 7 006 € (art. 196 B) et plafonds spécifiques du QF 1 103 €, 1 841 € et 2 055 € (art. 197 I 2), intégrés au lot 1 ; sous-plafond de 1 000 € pour l'abattement sur les pensions de retraite (art. 7), intégré au lot 2. Restent pour le lot 7 : grilles du taux neutre de PAS (art. 204 H).
| 4EA, 4EB | Revenus exonérés retenus pour le taux effectif | Taux effectif ; 4EB après abattement de 30 % | | ✅ | P3 |
| 4BN | Fin des revenus fonciers | Acomptes PAS uniquement, sans effet sur l'impôt ni sur le taux : saisie | | ✅ | P3 |

### 4.7 Revenus exceptionnels

| Cases | Objet | Règle | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 0XX | Revenus imposés selon le système du quotient | Impôt sur (revenu + 0XX ÷ 4) − impôt sur le revenu seul, le tout × 4, plafonnement du QF compris ; le RFR ne retient que le quart (`QUOKIRE`) | 163-0 A | ✅ | P2 |

### 4.8 Charges déductibles

| Cases | Objet | Règle | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 6DE | CSG déductible sur revenus du patrimoine | Déduction directe | 154 quinquies | ✅ | P2 |
| 6GI, 6GJ, 6EL, 6EM | Pensions alimentaires aux enfants majeurs | 6GI, 6GJ majorées de 25 % ; plafond par enfant 6 855 € (7 006 € en 2027) ; code M : RPALE | 156-II-2° | ✅ | P2 |
| 6GP, 6GU | Autres pensions alimentaires | 6GP majorée de 25 % (décision avant 2006), 6GU sans plafond ; code M : TOTPA | 156-II-2° | ✅ | P2 |
| 6DG, 6DD | Monuments historiques, déductions diverses | Déduction directe | | ✅ | P3 |
| 6RS–6RU, 6NS–6NU, 6PS–6PU (APS…), 6QR, 6QW, 6OS–6OU, 6QS–6QU | Épargne retraite (PER, PERP…) | Dans la limite du plafond saisi (6PS…) ; mutualisation entre conjoints (6QR). 6QW : quatre fois le plafond de l'année ; 6OS…, 6QS… réduisent le plafond de l'année suivante, affiché | 163 quatervicies | ✅ | P1 |

### 4.9 Réductions et crédits d'impôt

| Cases | Objet | Nature, taux, plafond (à confirmer pour 2026) | Réf. | Statut | Prio |
|---|---|---|---|---|---|
| 7UD | Dons aux personnes en difficulté | Réduction 75 %, base 1 000 € (2 000 € en 2027, LF 2026 art. 28) ; excédent → 66 % | 200 | ✅ | P1 |
| 7UQ | Dons pour le château de Chambord (2026) ; en 2026 : dons du 14.10 au 31.12.2025 | Réduction 75 %, base 1 000 € (LF 2026, art. 30), plafond distinct supposé | 200 | ✅ | P3 |
| 7UF, 7UH | Dons d'intérêt général, partis politiques | Réduction 66 %, base 20 % du revenu imposable ; partis plafonnés à 15 000 € | 200 | ✅ | P1 |
| 7XS–7XY | Reports de dons excédentaires | Imputés avant les dons de l'année, dans la limite des 20 % ; excédent reportable affiché | 200-1 | ✅ | P3 |
| 7VA, 7VC | Dons dans l'Union européenne | Comme 7UD / 7UF | | ✅ | P3 |
| 7AC, 7AE, 7AG | Cotisations syndicales | **Crédit** 66 %, plafond 1 % des salaires et pensions, rien en frais réels | 199 quater C | ✅ | P2 |
| 7DB, 7DR, 7DL, 7DQ, 7DG | Emploi à domicile | Crédit 50 %, 12 000 € + majorations (enfants, plus de 65 ans, APA), 15 000 € la première année, 20 000 € en cas d'invalidité | 199 sexdecies | ✅ | P1 |
| 7CD, 7CE | Hébergement en établissement pour personnes dépendantes | Réduction 25 %, 10 000 € par personne | 199 quindecies | ✅ | P2 |
| 7GA–7GC, 7GE–7GG | Garde des enfants de moins de 6 ans | Crédit 50 %, 3 500 € par enfant (moitié en résidence alternée) | 200 quater B | ✅ | P1 |
| 7EA–7EG | Enfants scolarisés | Réduction 61 / 153 / 183 € (moitié en résidence alternée), supprimée au millésime 2027 (LF 2027 art. 3) | 199 quater F | ✅ | P1 |
| 7GZ | Rente-survie, épargne handicap | Réduction 25 %, 1 525 € + 300 € par enfant à charge (150 € en résidence alternée) | 199 septies | ✅ | P3 |
| 7WN, 7WO, 7WM, 7WP | Prestation compensatoire | Réduction 25 %, 30 500 € (`PLAFPRESCOMP`), proratisation et capital en substitution | 199 octodecies | ✅ | P3 |
| 7BK–7BO, 7AK–7AO | Loc'Avantages | Réduction de 15 % à 65 % des loyers bruts ; 7AK–7AO à partir du millésime 2027 | 199 tricies | ✅ | P3 |
| 7WL, 7WR | Travaux PPRT | Crédit 40 %, plafond 20 000 € (dépenses antérieures non saisies) | 200 quater A | ✅ | P3 |
| (7WI–7WK, 7ZQ–7ZT) | Aide aux personnes, bornes de recharge | Annoncés dans le menu officiel mais **sans case** dans le formulaire 2027 : non repris | | — | — |
| Autres réductions / crédits | Montants calculés saisis à la main | Conservés pour les dispositifs hors modèle simplifié et pour ne pas perdre les saisies existantes | | ✅ | — |
| — | Plafonnement global des niches | 10 000 € sur Loc'Avantages, emploi à domicile et garde (code M `A13REELA`) ; le palier de 18 000 € ne concerne aucune case du modèle simplifié | 200-0 A | ✅ | P1 |

### 4.10 Divers et prélèvement à la source

| Cases | Objet | Règle | Statut | Prio |
|---|---|---|---|---|
| 8UT | Plus-values en report non expiré | Saisies ; sans effet sur le RFR du simulateur officiel | ✅ | P3 |
| 8TF | Reprises de réductions ou crédits | Ajout à l'impôt | ✅ | P3 |
| 8TI, 8TK | Revenus étrangers : taux effectif, crédit égal | 8TI : taux effectif et RFR (le code M ne l'applique pas lui-même) ; 8TK supposée égale aux revenus 1AF, 1AL, 4BK, 4BL | ✅ | P3 |
| 8EA | Avance de réductions et crédits | Ajoutée au solde | ✅ | — |
| 8HV / 8IV, 8HW / 8IW | Retenues et acomptes d'IR, par déclarant | Déduits du solde | ✅ | P1 |
| 8HX / 8IX, 8HZ / 8IZ | Acomptes de prélèvements sociaux, régularisations | Solde des prélèvements sociaux (sur les revenus fonciers) | ✅ | P2 |
| 8HY / 8IY | Régularisations d'impôt sur le revenu obtenues | Ajoutées au solde | ✅ | P2 |

## 5. Lots réalisés et points restants

Chaque lot suit le même cycle : recherche (code M, brochure, CGI) → paramètres sourcés → calcul → tests unitaires → interface.

Pour les revenus 2026, le code M n'est pas encore publié. On part donc du code M des revenus 2025, auquel on applique les changements de la loi de finances 2027. Chaque règle concernée est signalée comme telle.

| Lot | Contenu | Recherches principales |
|---|---|---|
| 0 ✅ | Fondations : codes de cases, millésime 2027 provisoire, migration des dossiers, arrondis du code M | Fait le 7 décembre 2026. Paramètres de la loi adoptée intégrés le 22 décembre 2026. Reste : contrôler le texte publié au JO |
| 1 ✅ | État civil complet : parts, demi-parts spéciales, résidence alternée, rattachements, abattements personnes âgées et enfants mariés, outre-mer | Fait le 7 décembre 2026 (code M chap-6, chap-51). Reste : années de naissance des enfants |
| 2 ✅ | Salaires et pensions complets, y compris personnes à charge, frais réels, rentes viagères, revenus exonérés dans le RFR | Fait le 8 décembre 2026 (code M chap-81, chap-87, chap-88). Reste : cases 1HK à 1HQ (acomptes) |
| 3 ✅ | Capitaux mobiliers complets, assurance-vie, plus-values, PFU et 7,5 % | Fait le 8 décembre 2026 (code M chap-82, chap-4 `ITP`, chap-87). Reste : bases des prélèvements sociaux (lot 7) |
| 4 ✅ | Fonciers alignés sur les cases 4BA–4BD, revenus exceptionnels 0XX, taux effectif | Fait le 8 décembre 2026 (code M chap-83, chap-51, chap-87). Reste : taux de PAS hors revenus exceptionnels (lot 7) |
| 5 ✅ | Charges déductibles : pensions alimentaires, PER, CSG déductible | Fait le 8 décembre 2026 (code M chap-7, res-ser1, chap-perp). Reste : 6QW, 6OS…, 6QS… |
| 6 ✅ | Toutes les réductions et tous les crédits, reports, plafonnement global | Fait le 8 décembre 2026 (code M chap-3, chap-4, chap-plaf ; LF 2026 art. 28 et 30). Reste : reports de prestation compensatoire et cumul PPRT antérieur |
| 7 | Paiement : PAS par déclarant, régularisations, taux individualisés ; prélèvements sociaux, CEHR / CDHR si retenus | art. 204 A et suivants, 223 sexies, 224 |
| 8 | Import CSV dans le format de l'utilisateur, en correspondance avec les codes de cases | — |

## 6. Décisions et questions ouvertes

Tranchées le 7 décembre 2026 : millésime cible 2027 (revenus 2026) ; pas de tests contre le simulateur officiel (assoupli le 26 décembre 2026). Le 8 décembre 2026 : fonciers au réel saisis par les seules cases 4BA à 4BD.

1. **Prélèvements sociaux, CEHR et CDHR** : tranché le 8 décembre 2026, prélèvements sociaux sur les revenus fonciers seulement. Revu le 27 décembre 2026 : toutes les cases visibles du modèle simplifié sont saisies, CEHR et CDHR calculées. Reste : taux de prélèvement individualisés, lissage de la CEHR.
2. **Cases P3** (non-résidents, impatriés, monuments historiques, Loc'Avantages…) : toutes les intégrer, ou s'arrêter aux P1 et P2 ?
3. **Format du CSV** : en-tête et quelques lignes anonymisées, pour le lot 8.
