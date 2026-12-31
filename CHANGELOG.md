# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions selon
[Semantic Versioning](https://semver.org/lang/fr/). Les versions 1.x sont celles du template
SaaS dont Limpidia est issu (en anglais).

## [Non publié]

### Ajouté

- Extension Chrome : sur le simulateur officiel, une carte s'ouvre seule et remplit la page avec les cases du dossier (formule
  Plus). Les cases passent de Limpidia à l'extension sans ouvrir d'onglet et sans sortir du navigateur.
- Page « Déclaration » : une ligne se copie d'un clic, et l'extension s'installe depuis la page, avec ou sans Plus. La mascotte y
  joue la démonstration de l'accueil.
- Guide de remplissage : une question par écran, l'impôt et l'effet de chaque réponse calculés en direct, une liste
  à cocher pour ne demander que les montants utiles. Il s'ouvre seul sur un dossier jamais rempli, se quitte et se
  reprend à tout moment (« Remplir avec le guide »). Il écrit dans les cases du dossier.
- Mascotte : le bout d'encre de l'accueil vient expliquer chaque case quand on touche son « ? ». Une situation de la vie
  courante, puis ce que la case change et où trouver le chiffre.
  Elle remplace les textes d'aide permanents du formulaire et accompagne aussi le guide.
- Page « Déclaration » : les cases du dossier à recopier sur la déclaration en ligne.
- Paiement unique par saison avec Stripe (page `/tarifs`, table `purchase`) : ouvre la création de
  comparaisons et la page « Déclaration ». Éteint tant que les variables `STRIPE_*` sont vides. Page « Conditions de vente ».
- Formules « Gratuit » et « Plus » : page Tarifs publique, section sur l'accueil, formule visible dans le menu du compte. Une
  fonction réservée montre un aperçu tiré du dossier du membre à côté de la formule.
- Navigation par sections (Mon dossier, Comparaisons, Déclaration) et menu du compte : formule, compte, utilisateurs, thème, déconnexion.
- Visite guidée : des missions dans une fenêtre par-dessus la page, une visite sans Plus et une autre après l'achat. La mascotte
  montre où agir. Elle se réduit, se ferme et se relance depuis le menu du compte.
- Une comparaison offerte sans Plus, et une page de remerciement après l'achat.
- Un e-mail confirme l'accès à Plus ouvert par un code à 100 %.
- Prix de lancement pour les 50 premiers achats (`STRIPE_EARLY_PRICE_ID`), places réservées pendant le paiement.
- Boutons d'appel réécrits : chacun dit ce qu'on obtient.
- Bandeau de l'offre de lancement, prix barré, remise et places restantes.
- Turnstile : format compact sur les petits écrans, message quand un bloqueur l'empêche de charger, thème du site ; la page Confidentialité cite Cloudflare dès que les clés sont en place.
- Confidentialité : la sauvegarde chiffrée de chaque nuit, son hébergeur et sa durée de garde.
- Téléphone : en-tête sur une ligne avec un menu burger, plus aucun défilement horizontal. Guide : la réponse déjà au dossier est marquée. Pages légales centrées et plus larges.
- Saison définie dans les conditions de vente : du 1er janvier au 31 décembre.
- Rétractation en ligne (`/retractation`) avec remboursement automatique, et confirmations d'achat et de rétractation par e-mail.
- E-mails aux clients refaits sur un modèle unique, en HTML et en texte brut : code, mot de passe, achat, rétractation.
- Identité du vendeur, garantie légale, médiateur et formulaire de rétractation dans les pages légales.
- « Donner mon avis » dans le menu du compte : le message arrive par e-mail à `CONTACT_MAIL_TO`.
- `SIGNUP_ALLOWED_EMAILS=*` ouvre les inscriptions à tous.
- Accueil : inscrits, clients et prix sous le héros, puis trois scènes à manipuler (dossier gardé sous clé, comparaison,
  remplissage automatique annoncé pour bientôt). Une seule mascotte les joue, de section en section, et entre par le bord de la page.
- Pages « Mentions légales » et « Confidentialité », liées depuis le pied de page. Éditeur et contact se règlent dans `src/config/site.ts`.

### Modifié

- Tailles, espacements, angles et points de rupture ramenés à l'échelle de Tailwind. Boutons, cases à cocher, totaux, barre du bas et
  liens partagés au lieu d'être refaits. Anneau de focus et bordures de champ assez contrastés en thème clair.
- Enregistrement automatique : changer de page aussitôt après une saisie ne la perd plus, et un second onglet ne peut plus écraser
  le premier.
- Rétractation : un achat récent reste remboursable après le changement de saison.
- Coupure réseau : la connexion, le mot de passe et la suppression du compte affichent un message au lieu de rester figés. Plus
  aucune erreur en anglais.
- Sécurité : le code à 6 chiffres ne sert qu'à confirmer l'adresse, « Repartir de zéro » déconnecte les autres appareils, et les pages
  ne chargent rien et n'envoient rien ailleurs que sur le site et l'anti-robot : scripts, images, cadres, formulaires et
  requêtes (`Content-Security-Policy`). Un lien vers la page de connexion ne peut plus mener à un autre site.
- Code réorganisé et passé en anglais : `src/`, un dossier par domaine, moteur de calcul en TypeScript avec une fonction par étape,
  mise en forme avec Tailwind seulement. Prettier, ESLint et les tests tournent sur GitHub à chaque envoi. Voir `docs/architecture.md`.
- API et base renommées en anglais ; la migration `0007` renomme les tables et colonnes sur place, sans perte. **À faire en mettant à
  jour** : dans `.env`, `EDITEUR_ADRESSE` devient `SELLER_ADDRESS`, `EDITEUR_TELEPHONE` devient `SELLER_PHONE` et
  `STRIPE_SOUTIEN_PRICE_ID` devient `STRIPE_EARLY_PRICE_ID` ; dans Stripe, le webhook va vers `/api/webhooks/stripe`.
- Le dossier porte toujours sur la saison en cours : plus de choix d'année, y compris pour un dossier enregistré sur 2026.
- Simulateur : le formulaire prend la place (cases par deux sur grand écran), le relevé se resserre et son détail se replie.
- Guide : la progression montre un trait par question, avec le nom de l'étape en cours. Deux boutons seulement, « Continuer » et
  « Passer » ; une question passée est rappelée à la fin.
- Mascotte : elle se balade dans la page et sa bulle s'ouvre par-dessus, sans déplacer le formulaire.
- Comparaisons : l'écart s'affiche en un seul montant signé, suivi des seuls chiffres qui changent.
- Millésime 2027 : montants de la loi de finances adoptée le 18 décembre 2026 (texte n° 413) à la place de ceux du projet
  de loi. Barème à 11 855 / 30 230 / 86 438 / 185 919 €, abattement sur les pensions de retraite limité à 1 000 € par foyer
  (3 000 € dans le projet), réduction pour frais de scolarité supprimée. Reste provisoire jusqu'à la promulgation.
- Nouvelle case, aussi posée par le guide : retraité en 2025 sans impôt à payer sur les revenus 2025. Ces foyers gardent
  l'abattement complet pour les revenus 2026 (art. 7, II).
- Chiffrement de bout en bout : dossiers et comparaisons sont chiffrés **dans le navigateur** avec une clé par
  membre, emballée par son mot de passe (ou une phrase de chiffrement pour un compte Google ; Argon2id) et par un
  kit de secours montré une fois. Le serveur ne stocke que des blocs chiffrés et ne peut plus les lire
  (table `vault_key`). Les API ne reçoivent que des données chiffrées. Mot de passe oublié : il faut le kit,
  sinon « Repartir de zéro ».

### Retiré

- Reprise des dossiers laissés dans le navigateur par l'ancienne version statique.
- `DATA_ENCRYPTION_KEY` et le chiffrement côté serveur.

### Sécurité

- Rôle admin limité à ce qu'utilise `/admin` (lister, changer un rôle, supprimer) : plus de prise
  d'identité ni de changement du mot de passe ou de l'e-mail d'un membre (template 1.1.1, `src/features/auth/permissions.ts`).
- Jetons OAuth chiffrés en base avec `BETTER_AUTH_SECRET` ; les jetons déjà enregistrés restent lisibles.
- Conteneurs sans gain de privilèges (`no-new-privileges`) ni capabilities Linux, sauf la base.

### À faire après la mise à jour

- Les données chiffrées par l'ancienne clé serveur ne sont pas reprises : base remise à zéro, comptes à recréer.
  Migration `0003_coffre` (appliquée par le service `migrate`). Retirer `DATA_ENCRYPTION_KEY` de `.env`.

## [2.0.0] - 2026-12-15

Limpidia : le template devient un simulateur de l'impôt sur le revenu.

### Ajouté

- Moteur de calcul de l'impôt sur le revenu (`lib/fiscal/`) : règles du simulateur officiel,
  millésimes 2026 et 2027 (provisoire), 94 cas de test.
- Dossier par membre (`/dossier`) : toutes les cases du modèle simplifié, enregistrement
  automatique, relevé détaillé du calcul.
- Comparaisons (`/comparaisons`) : variantes du dossier, écarts ligne par ligne, 50 au plus.
- Chiffrement AES-256-GCM des dossiers et comparaisons (`DATA_ENCRYPTION_KEY`).
- Inscriptions sur invitation (`SIGNUP_ALLOWED_EMAILS`).
- Identité visuelle complète (charte, logotype, favicon, image de partage, thèmes clair et
  sombre) et page d'accueil avec calcul en direct et démonstration automatique.
- `/compte` remplace `/dashboard`.

### Retiré

- Facturation Stripe (plugin, dépendances, page `/pro`, variables `STRIPE_*`). La table
  `subscription` et les colonnes `stripe_*` restent en base, inutilisées.

### À faire après la mise à jour

- Ajouter `DATA_ENCRYPTION_KEY` et `SIGNUP_ALLOWED_EMAILS` à `.env`.
- Migration `0002_dossiers` (appliquée par le service `migrate`).

## [1.1.1] - 2026-12-15

### Security

- Admins no longer have Better Auth's default admin permissions: they could
  impersonate a user or set their password or email, and so read their data.
  Roles are now explicit (`src/features/auth/permissions.ts`, passed to `admin()` and
  `adminClient()`): admin may only list users, change roles and delete accounts,
  which is what `/admin` uses.

### Upgrade notes

- If your project calls other admin APIs (ban, revoke sessions, update a user…),
  add the matching permission to `adminRole` in `src/features/auth/permissions.ts`.

## [1.1.0] - 2026-12-10

### Added

- One login page for sign-in and sign-up, email first: OAuth buttons (with
  provider icons), then the email; `POST /api/auth/identify` (plugin in
  `lib/identify.ts`) says whether to show the password step or the sign-up form.
  Rate limited to 5 per minute per IP.
- Sign-up asks for first and last name (`user.first_name`, `user.last_name`;
  `name` is derived from them). Google fills them on OAuth sign-up.
- Password policy enforced on the server for sign-up, change, reset and
  set-password (`lib/password.ts`): at least 12 characters and a zxcvbn-ts score
  of 3 or more, checked against the user's email and names. Strength meter and
  show/hide toggle on every new-password field.
- Email verification by 6-digit code on the login page (Better Auth `emailOTP`)
  instead of a link: sent at sign-up and on sign-in while unverified, valid
  10 minutes, 3 tries. Six-box input (paste, Backspace, auto-submit, iOS/macOS
  code suggestion); "Resend code" after a 60-second cooldown.
- `cleanup` service in `docker-compose.yml`: deletes accounts still unverified
  7 days after sign-up (only when SMTP is configured).
- Optional Cloudflare Turnstile (`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`)
  through Better Auth's captcha plugin.
- Dashboard: change password (signs out other sessions) and self-service account
  deletion (password or fresh session, typed confirmation; Stripe subscriptions
  are cancelled first). Plan row shows the renewal or end date.
- `lib/auth-errors.ts`: one place to word (or translate) Better Auth errors,
  including rate limiting (429). Used by every auth and billing form.
- Stripe Checkout: required billing address, VAT number collection, language from
  `siteConfig.lang`, optional `STRIPE_TAX_RATE_ID`.
- `activeSubscription()` returns the running subscription (with `periodEnd`).
- `/login?email=` and `/forgot-password?email=` pre-fill the email field.
- `app/error.tsx` and `app/not-found.tsx`.
- `db/app-schema.ts` for project tables, kept apart from the generated auth schema.
- `npm test` (`node --test lib/`, Node 22.18+ for TypeScript).

### Changed

- `/login?mode=signup` is gone: the email decides. Links point to `/login`.
- Minimum password length 8 → 12. Existing passwords keep working.
- Stripe customers are created at first checkout, not at sign-up.
- Next.js 16.5.

### Fixed

- Upgrade buttons only show when both `STRIPE_SECRET_KEY` and
  `STRIPE_PRO_PRICE_ID` are set (`billingEnabled`).
- Emails are trimmed before sign-in, sign-up and password reset requests.

### Security

- Docker network `internal` is now `internal: true`: the database and the migrate
  job have no outside access.

### Upgrade notes

- Run `npm install` (new dependencies: `@zxcvbn-ts/*`, `zod`; Next.js 16.5).
- New migration `0001_user_names`. A project that already has its own
  `drizzle/0001_*` migration gets a conflict in `drizzle/meta/_journal.json`:
  keep the template's migration, then regenerate yours (`npm run db:generate`).
- If your project defined tables in `db/schema.ts`, move them to `db/app-schema.ts`.
  Tables referencing `user.id` need `onDelete: "cascade"`, or the cleanup fails
  for those users.
- New optional env variables: `STRIPE_TAX_RATE_ID`, `TURNSTILE_SITE_KEY`,
  `TURNSTILE_SECRET_KEY`.
- **Before deploying with SMTP set**: existing unverified users get deleted after
  7 days. If they should stay, run `UPDATE "user" SET email_verified = true;`
  (see README, Email).

## [1.0.0] - 2026-11-03

First tagged release.

### Added

- Next.js 16 (App Router), PostgreSQL, Drizzle ORM, Docker Compose behind Traefik,
  one-shot migration service.
- Better Auth: email/password, optional Google and GitHub (shown only when
  configured), roles, route protection in `proxy.ts` plus per-page checks.
- Admin page: paginated users, role changes, deletion (cancels the user's
  Stripe subscriptions first).
- Stripe subscriptions (`pro` plan), dashboard, Pro page with upsell.
- Optional SMTP (OVH MX Plan compatible): email verification and password reset.
- Light / dark / system theme without flash.
- `site.config.ts`: project name, description, language and pricing in one file;
  per-page titles (`Page · Name`).
