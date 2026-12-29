# Product

## Platform

web

## Users

Des particuliers français qui déclarent leur impôt sur le revenu et veulent comprendre ce qu'ils paient. Aujourd'hui : des proches invités par l'auteur ; demain, possiblement un public plus large venu par le bouche-à-oreille. Ils arrivent souvent avec un peu d'appréhension (l'impôt est un sujet stressant) et veulent savoir vite combien, pourquoi, et ce qui changerait s'ils faisaient autrement.

## Product Purpose

Limpidia calcule l'impôt sur le revenu avec les règles du simulateur officiel. Chaque membre tient **son dossier** (les cases de la déclaration, enregistrées au fil de la saisie), voit le **calcul instantané** et son relevé détaillé (revenus, abattements, quotient familial, barème tranche par tranche, réductions, crédits), et crée des **comparaisons** : des variantes du dossier (rattacher un enfant, opter pour le barème, faire un don) dont l'écart s'affiche ligne par ligne sans jamais toucher au dossier. Réussite : le visiteur comprend son impôt et revient chaque année.

## Positioning

Pas un simulateur de plus : un relevé qui explique chaque euro, étape par étape, et des variantes comparées ligne par ligne sur son propre dossier. Les mêmes règles que le simulateur officiel, sans être l'administration.

## Operating Context

Saisie depuis les documents fiscaux (déclaration pré-remplie, imprimés fiscaux uniques, attestations), sur ordinateur surtout, parfois sur mobile pour consulter. Usage concentré au printemps (déclaration) et ponctuellement pour anticiper.

## Capabilities and Constraints

- Privé, accès sur invitation tant que `SIGNUP_ALLOWED_EMAILS` ne vaut pas `*` (adresses autorisées côté serveur, aucun formulaire de demande d'invitation). La landing n'offre que « Se connecter ».
- Données chiffrées dans le navigateur (de bout en bout), illisibles pour le serveur ; jamais partagées.
- Le moteur de calcul tourne aussi dans le navigateur : la landing peut faire un calcul de démonstration en direct, sans compte et sans rien envoyer (validé par l'auteur).
- Simulation indicative, sans valeur d'avis d'imposition.
- Dossier et calcul gratuits. Un paiement unique par saison, sans abonnement, ouvre la formule Plus : les comparaisons, la page « Déclaration » et l'extension Chrome ; éteint tant que Stripe n'est pas configuré.

## Brand Commitments

- Nom : **Limpidia** (de « limpide »). Signature : « Chaque euro s'explique. »
- Charte graphique fournie (`docs/charte-graphique.webp`) : logotype à L calligraphique, monogramme L à trois traits (« les trois traits du L évoquent les étapes du calcul »), filigrane de lignes ondulées, palette Encre #0B3026, Ivoire #FCF7ED, Sauge #A6C6AA, Cuivre #B57142, Nuit #081F1A, typographies Newsreader et Source Sans 3, pictogrammes au trait (Dossier, Calcul, Variantes, Sécurité).
- Ton : professionnel, français, sobre ; calme et rigoureux. Les chiffres sont les personnages principaux.
- Interdits : esthétique « IA » (dégradés néon, halos, blobs, 3D générique ; aucune mascotte hormis le bout d'encre de l'accueil, qui explique les cases), imagerie administrative (Marianne, drapeau, bâtiments officiels), fausse urgence (le nombre de places de l'offre de lancement est le vrai, lu en base), faux compteurs, promesses d'économie chiffrées inventées.

## Evidence on Hand

L'extension Chrome remplit les formulaires officiels de impots.gouv.fr : le simulateur toute l'année, la déclaration en ligne après son ouverture au printemps, le temps de l'adapter. La vente n'ouvre qu'une fois l'extension publiée sur le Chrome Web Store. Les nombres d'inscrits et de clients de la saison sont lus en base, arrondis vers le bas et masqués sous 10 ; une note des membres viendra quand il y aura de vrais avis.

Aucun témoignage, chiffre d'usage ni presse : n'en inventer aucun. Preuves disponibles : le moteur de calcul lui-même (testé, règles sourcées dans `docs/regles-de-calcul.md`), le relevé détaillé, les comparaisons.

## Product Principles

- S'il faut expliquer quoi faire, l'interface n'est pas assez explicite.
- Montrer le calcul plutôt que l'affirmer.
- Aucune information inutile : chaque élément d'une page doit servir la décision ou la compréhension.
- La confiance vient de la clarté et de la rigueur, jamais de la pression.

## Accessibility & Inclusion

Français uniquement. Thèmes clair et sombre (et système). Contraste AA, navigation clavier, mouvements réduits respectés.
