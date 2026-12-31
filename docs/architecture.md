# Architecture

Comment le code est rangé, et les règles qu'il suit. Les calculs fiscaux sont décrits dans [regles-de-calcul.md](regles-de-calcul.md), la mise en production dans [exploitation.md](exploitation.md).

## Les dossiers

```text
src/
  app/            routes seulement : pages, mises en page et API
  features/       un dossier par domaine
  components/     briques d'interface communes (ui/, layout/)
  lib/            outils sans rapport avec un domaine (formats, e-mail, thème, appels d'API)
  config/         réglages : site, vendeur, limites
  db/             schéma Drizzle et connexion
drizzle/          migrations SQL
extension/        extension Chrome qui remplit le simulateur officiel
```

Un domaine contient ce dont il a besoin, et rien d'autre :

```text
features/scenarios/
  components/     interface du domaine
  queries.ts      accès à la base (serveur seulement)
  ideas.ts        logique pure
  ideas.test.ts   son test, à côté
```

| Domaine | Rôle |
| --- | --- |
| `tax-engine` | moteur de calcul : du foyer à l'impôt, sans interface ni base |
| `tax-form` | cases du formulaire, validation des réponses, explications |
| `tax-statement` | relevé du calcul, ligne par ligne |
| `tax-file` | dossier du membre |
| `scenarios` | comparaisons |
| `declaration` | cases à recopier sur impots.gouv.fr |
| `autofill` | extension : installation et remise des cases du dossier |
| `guide` | questionnaire de première saisie |
| `tour` | visite guidée : missions, progression gardée dans le navigateur, mascotte par-dessus la page |
| `vault` | chiffrement dans le navigateur, clés, kit de secours |
| `auth`, `account`, `admin` | connexion, compte, administration |
| `billing` | offre Plus, commandes, Stripe, rétractation |
| `landing`, `mascot`, `navigation`, `legal`, `methodology`, `feedback` | page d'accueil, mascotte, en-têtes et pieds de page, pages légales, sources des règles, avis |

## Les dépendances vont dans un seul sens

`app` → `features` → `components`, `lib`, `db`, `config`. ESLint refuse l'inverse, ainsi que les imports en boucle. Un domaine peut en utiliser un autre (`scenarios` se sert de `tax-form`), jamais dans les deux sens : ce qui sert à deux domaines qui s'ignorent va dans `components` ou `lib`. On importe un fichier directement, sans `index.ts` de regroupement.

## L'extension Chrome

Elle réutilise le code de `src/features`, `src/components` et `src/lib`. `src` n'importe jamais rien d'elle (ESLint le refuse) et elle n'entre pas dans l'image Docker du site.

| Fichier | Rôle |
| --- | --- |
| `manifest.ts` | ce que Chrome lit en premier : fichiers et sites autorisés |
| `content-script.ts`, `page/` | sur le simulateur : reconnaît la page, y pose la carte et la mascotte |
| `card.html`, `card/` | la carte, une page de l'extension affichée dans un cadre |
| `mascot.html`, `mascot/` | la mascotte de `src/features/mascot`, sur un calque qui laisse passer les clics |
| `background.ts` | en arrière-plan : demande à Limpidia la connexion et l'accès à Plus, répond au clic sur l'icône |
| `hidden-page.html`, `hidden-page/` | la lecture du dossier dans un document invisible |
| `simulator/` | tout ce qui dépend du simulateur officiel, et rien ailleurs |
| `config.ts` | l'adresse de Limpidia |

L'extension n'a ni la clé ni le mot de passe. Au clic sur « Remplir la page » :

1. `background.ts` charge `/extension/lecture` dans un document invisible (`hidden-page/`, API `offscreen` de Chrome) : ni onglet, ni fenêtre ;
2. cette page vérifie la session et l'offre Plus, déchiffre le dossier avec la clé gardée par le navigateur, puis envoie les cases à l'extension, désignée par son identifiant (`src/config/extension.ts`) ;
3. l'extension n'accepte que la réponse de cette page, hors de tout onglet, et ferme le document. Elle ne garde les cases qu'en mémoire, le temps de remplir la page.

`/extension/lecture` est la seule page du site qui se charge dans un cadre, et seule notre extension peut le faire (`next.config.ts`). Elle n'affiche rien. Le script posé sur le simulateur ne peut pas demander le dossier : il ne reçoit que les cases à écrire.

S'il manque quelque chose (connexion, coffre fermé, case à corriger), l'extension montre `/extension/connexion`. Le bouton « Revenir au simulateur » n'envoie aucun montant : l'extension relit alors le dossier, et l'onglet de Limpidia passe sur le dossier.

La page « Déclaration » propose de l'installer, avec ou sans Plus. Elle sait si l'extension est là en lui envoyant un message vide : Chrome le refuse quand elle manque, et l'extension l'ignore. La démonstration est celle de l'accueil.

`npm run build:extension` la construit dans `extension/dist`, le dossier à charger dans Chrome. La publication est décrite dans [chrome-web-store.md](chrome-web-store.md).

## Du navigateur à la base

1. Le membre remplit le formulaire. `tax-form` valide les réponses, `tax-engine` calcule, tout se passe dans le navigateur.
2. `vault` chiffre les réponses avec la clé du membre. Le serveur ne reçoit jamais que le texte chiffré.
3. Une route de `app/api` vérifie la session, l'origine et le corps (`readMemberRequest`), puis appelle le `queries.ts` du domaine.
4. `queries.ts` filtre toujours par l'utilisateur de la session.

Un enregistrement automatique nomme les blocs qu'il remplace (`use-autosave.ts`). Si le dossier a changé dans un autre onglet, le serveur répond 409 et n'écrase rien.

Une route d'API ne fait que lire la demande, appeler le domaine et répondre (`errorResponse`, `emptyResponse`). Côté navigateur, `callApi` est le seul endroit qui appelle `fetch` vers nos routes.

| Route | Rôle |
| --- | --- |
| `PUT /api/tax-file` | enregistrer le dossier |
| `POST /api/scenarios`, `PATCH` et `DELETE /api/scenarios/[id]` | comparaisons |
| `GET`, `POST`, `PUT`, `DELETE /api/vault-key`, `POST /api/vault-key/password` | clé de chiffrement |
| `POST` et `GET /api/checkout` | aller payer, revenir du paiement |
| `POST /api/webhooks/stripe` | messages de Stripe |
| `POST /api/withdrawal` | rétractation |
| `POST /api/feedback` | avis |
| `GET /api/plus-access` | accès à Plus, demandé par l'extension |
| `/api/auth/*` | Better Auth |

## Le style

- `app/globals.css` ne contient que les couleurs, les polices, les règles de base et quatre utilitaires (`page-container`, `heading`, `numeral`, `ink-panel`). Aucune classe de composant.
- Un composant se met en forme avec Tailwind, et seulement avec Tailwind : ni module CSS, ni feuille de style par domaine. ESLint refuse d'importer un fichier `.css` ailleurs que dans la mise en page racine.
- Les animations sont déclarées dans `app/animations.css`, dans le thème de Tailwind. `--animate-trace` y donne la classe `animate-trace`.
- Les tailles, espacements, angles et points de rupture sont ceux de Tailwind. Une valeur entre crochets se réserve aux grilles et aux positions calculées.
- L'anneau de focus vient d'une seule règle, dans `globals.css`. Un composant n'en écrit pas.
- Une même suite de classes répétée indique un composant à extraire.
- Les couleurs viennent des variables de la charte (`text-muted`, `bg-surface`, `border-line`…), qui donnent les deux thèmes. `dark:` est réservé aux exceptions.
- Les blocs toujours sombres (offre Plus, pied de page) prennent `ink-panel`, puis les couleurs fixes de la charte (`text-sage`, `border-bronze`).
- Avant d'écrire un bouton, un champ ou un lien, regarder `components/ui`.

## Conventions

- Tout le code est en anglais : fichiers, fonctions, variables, classes, API, base, commentaires, tests. Seuls les textes affichés et les adresses des pages (`/tarifs`, `/comparaisons`) sont en français.
- Fichiers en `kebab-case`, composants et types en `PascalCase`, fonctions et variables en `camelCase`, constantes de module en `UPPER_SNAKE_CASE`.
- Une fonction fait une chose. Au-delà de 150 lignes, ou de 400 pour un fichier, ESLint demande de découper.
- Les commentaires disent pourquoi, jamais quoi.
- Prettier et ESLint (règles recommandées de Next.js et de typescript-eslint) décident de la forme. `npm run check` lance tout, GitHub aussi à chaque envoi.

## Vocabulaire

| Français | Code |
| --- | --- |
| dossier | `taxFile` |
| comparaison | `scenario` |
| relevé | `statement` |
| foyer, personne à charge | `household`, `dependant` |
| situation de famille | `familyStatus` |
| réponses, case | `answers`, `box` |
| millésime (année de l'impôt) | `taxYear` |
| année des revenus | `incomeYear` |
| parts, quotient (revenu par part) | `shares`, `incomePerShare` |
| tranche, barème | `bracket`, `scale` |
| abattement, déduction | `allowance`, `deduction` |
| réduction, crédit d'impôt | `reduction`, `credit` |
| décote | `lowIncomeDiscount` |
| prélèvements sociaux | `socialLevies` |
| prélèvement à la source, solde | `withheldTax`, `balance` |
| clé de chiffrement, kit de secours | `vaultKey`, `kit` |
| achat, commande, saison | `purchase`, `order`, `season` |
| rétractation | `withdrawal` |

## Ce qui ne doit pas changer

Ces valeurs sont déjà dans des données enregistrées. Les modifier rendrait des dossiers illisibles.

- Les contextes de chiffrement `dossier:<utilisateur>` et `comparaison:<utilisateur>:<id>`, et l'étiquette `limpidia-secours` du kit.
- Le format chiffré `v2.<iv>.<données>`.
- La base IndexedDB `limpidia`, version 1, magasin `cles`.
- Les anciennes clés des réponses (`situation`, `autresRevenus`…), encore lues dans les dossiers enregistrés avant le passage à l'anglais.
