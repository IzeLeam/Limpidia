<p align="center">
  <img src="app/opengraph-image.png" alt="Limpidia : Chaque euro s’explique." width="820">
</p>

<p align="center">
  <strong>Simulateur de l'impôt sur le revenu français, fidèle aux règles du simulateur officiel,<br>qui montre d'où vient chaque euro.</strong>
</p>

<p align="center">
  <a href="https://impots.lucaprc.fr">impots.lucaprc.fr</a> · accès sur invitation
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-0B3026?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-0B3026?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-0B3026?logo=typescript&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-17-0B3026?logo=postgresql&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-112%20passent-B57142">
</p>

---

L'impôt paraît opaque à la plupart des gens. Limpidia le rend lisible : chaque membre tient **son dossier** (toutes les cases de la déclaration, enregistrées au fil de la saisie), voit l'impôt **recalculé à chaque frappe** avec un relevé étape par étape, et crée des **comparaisons** pour mesurer l'effet d'un don, d'un enfant rattaché ou d'une option, sans toucher au dossier.

![Page d'accueil : la phrase dont les blancs sont des paramètres, et le calcul en cinq étapes](docs/captures/accueil.png)

## Ce que fait l'application

- **Un calcul en direct sur la page d'accueil.** Une phrase dont les blancs sont des réglages (« Avec 42 000 € de salaires… seul(e) / en couple et 0 enfant ») et l'équation qui en découle, des salaires jusqu'à l'impôt. Une petite bulle joue avec les réglages tant que personne n'y touche, pour montrer qu'ils se manipulent. Rien n'est envoyé : le moteur tourne dans le navigateur.
- **Le dossier.** Toutes les cases du modèle simplifié du simulateur officiel (codes 1AJ, 7UF…), groupées en sections, validées dans le navigateur et sur le serveur, enregistrées automatiquement. À côté, le relevé complet : revenus, abattements, quotient familial, barème tranche par tranche, décote, réductions, crédits, prélèvements sociaux.
- **La mascotte.** Un « ? » par case l'appelle : elle explique la case avec une situation de la vie courante, puis dit ce qu'elle change et où trouver le chiffre.
- **Le guide.** Pour la première fois : une question à la fois (situation, salaire, enfants, puis seulement ce qui vous concerne), l'impôt qui bouge à chaque réponse et l'effet de chacune. Tout peut être passé, quitté et repris ; les réponses remplissent directement les cases du dossier.
- **Les comparaisons.** Des variantes du dossier qui ne gardent que les cases modifiées. L'écart s'affiche ligne par ligne, et chaque case modifiée se rétablit d'un clic.
- **Une saison à la fois.** Le dossier porte sur la déclaration 2027 (revenus 2026, paramètres de la loi de finances adoptée le 18 décembre 2026, provisoires jusqu'à sa promulgation). Le moteur garde aussi les paramètres définitifs de 2026, qui servent à la démonstration de l'accueil et aux tests.

| Le dossier et son relevé | Une comparaison |
| --- | --- |
| ![Le dossier : formulaire à gauche, impôt et relevé détaillé à droite](docs/captures/dossier.png) | ![Une comparaison : 660 € de moins que le dossier, tableau des écarts](docs/captures/comparaison.png) |

## Le moteur de calcul

`lib/fiscal/` contient le calcul (`impot.js`), les paramètres sourcés de chaque millésime (`config.js`) et le modèle du formulaire (`formulaire.ts`). Le simulateur officiel calcule côté serveur sans publier ses règles : elles ont été reconstruites depuis la brochure pratique de la DGFiP, le code source officiel du calcul (langage M) et le texte du projet de loi de finances, puis couvertes par **94 cas de test** chiffrés.

- [docs/regles-de-calcul.md](docs/regles-de-calcul.md) : chaque règle retenue, dans l'ordre du calcul, avec ses sources.
- [docs/plan-simulation-officielle.md](docs/plan-simulation-officielle.md) : l'inventaire des cases du simulateur officiel et l'état de chacune.

Simulation indicative, sans valeur d'avis d'imposition.

## Sécurité et données personnelles

- **Sur invitation** : seules les adresses autorisées côté serveur créent un compte, par e-mail comme par Google (ou tout le monde, selon la configuration).
- **Paiement facultatif** : la formule Plus s'achète en une fois par Stripe pour une saison, sans abonnement ; aucune donnée bancaire ne passe par le site.
- **Chiffrement de bout en bout** : dossiers et comparaisons sont chiffrés dans le navigateur (AES-256-GCM) avec une clé que seul le membre peut ouvrir, par son mot de passe ou un kit de secours (Argon2id). Le serveur, l'administrateur et les sauvegardes ne voient que des blocs chiffrés.
- **API cloisonnée** : session obligatoire, même origine, corps limités à 64 Ko, chaque requête filtrée par l'utilisateur de la session.
- **Comptes** : vérification de l'adresse par code à 6 chiffres, mots de passe de 12 caractères et score zxcvbn de 3 au moins vérifiés côté serveur, limitation de débit, Cloudflare Turnstile en option, suppression du compte en libre-service (données supprimées en cascade).

## Identité visuelle

Une charte (encre, ivoire, sauge, cuivre ; Newsreader et Source Sans 3) déclinée en clair et en sombre, pensée pour apaiser un sujet stressant : beaucoup d'air, des chiffres mis en valeur, une interface qui se comprend sans mode d'emploi. Le système est documenté dans [DESIGN.md](DESIGN.md), l'intention produit dans [PRODUCT.md](PRODUCT.md).

![Page d'accueil en thème sombre](docs/captures/accueil-sombre.png)

## Stack

| | |
| --- | --- |
| Application | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Données | PostgreSQL 17, Drizzle ORM et migrations SQL |
| Authentification | Better Auth : e-mail et mot de passe, Google, codes de vérification, rôles |
| E-mail | Nodemailer (SMTP) |
| Déploiement | Docker Compose derrière Traefik (HTTPS Let's Encrypt), migrations au démarrage |
| Tests | `node --test` |

## Démarrer en local

Node 22 ou plus, et Docker pour la base :

```bash
docker run -d --name limpidia-db -e POSTGRES_USER=app -e POSTGRES_PASSWORD=app \
  -e POSTGRES_DB=app -p 5432:5432 postgres:17-alpine
cp .env.example .env   # puis DATABASE_URL, BETTER_AUTH_URL, secrets et adresses invitées
npm install
npm run db:migrate
npm run dev
```

```bash
npm test        # moteur de calcul, formulaire, chiffrement, mots de passe, invitations
npm run lint
```

Mise en production, variables d'environnement, e-mail, OAuth et administration : [docs/exploitation.md](docs/exploitation.md).

## Organisation du dépôt

```text
app/                  pages (accueil, dossier, comparaisons, compte, admin, connexion) et routes API
components/accueil/   scènes de la page d'accueil et leur mascotte (regie.tsx)
components/simulateur/ formulaire, relevé, comparaisons, enregistrement automatique
lib/fiscal/           moteur de calcul, paramètres par millésime, modèle du formulaire
lib/                  authentification, chiffrement, accès aux dossiers, e-mails
db/, drizzle/         schéma Drizzle et migrations SQL
docs/                 règles de calcul, inventaire des cases, exploitation, charte graphique
```

L'historique des versions est dans [CHANGELOG.md](CHANGELOG.md).
