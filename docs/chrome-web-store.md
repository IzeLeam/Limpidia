# Fiche du Chrome Web Store

Les réponses à recopier dans le tableau de bord développeur. À tenir à jour avec `extension/manifest.ts` et la page Confidentialité : Google refuse une fiche qui les contredit.

## Ordre de la première publication

1. Envoyer le zip **sans le champ `key`** du manifeste, sans publier. Google donne alors son identifiant à l'extension.
2. Onglet « Package », « View public key » : recopier la clé dans `extension/manifest.ts` et l'identifiant dans `src/config/extension.ts`. Un test vérifie qu'ils vont ensemble.
3. Déployer le site. Avant cela, il refuse de donner un dossier à l'extension du Store, et l'examinateur la verrait échouer.
4. Remplir la fiche, puis envoyer pour examen en décochant la publication automatique. Une fois l'examen réussi, il reste 30 jours pour publier.

L'adresse du site est écrite dans l'extension (`extension/config.ts`). En changer après la publication ajoute une autorisation : Chrome désactive l'extension chez chacun jusqu'à son accord.

Pour chaque mise à jour : augmenter `version`, construire, et envoyer un zip dont `manifest.json` est à la racine.

## Fiche

| Champ | Valeur |
| --- | --- |
| Nom | Limpidia (vient du manifeste) |
| Résumé | vient du manifeste (`description`, 132 caractères au plus) |
| Catégorie | Outils |
| Langue | Français |
| Site officiel | https://impots.lucaprc.fr |
| Page d'accueil | https://impots.lucaprc.fr |
| Assistance | contact@lucaprc.fr |
| Contenu réservé aux adultes | Non |

### Description

```text
Limpidia remplit les formulaires officiels de impots.gouv.fr avec votre dossier, sans rien recopier.

COMMENT ÇA MARCHE
1. Remplissez votre dossier sur Limpidia. Votre impôt s'y calcule à chaque saisie.
2. Ouvrez le simulateur officiel de l'impôt sur le revenu.
3. Cliquez sur « Remplir la page ». Les cases se complètent sous vos yeux, et chacune reste marquée pour la relecture.

L'extension ne valide jamais à votre place : vous relisez, puis vous décidez.

CE QUE L'EXTENSION REMPLIT
Le formulaire simplifié du simulateur officiel. Le remplissage de la déclaration en ligne arrive chaque année après son ouverture par l'administration, le temps du développement.

VOS DONNÉES
Votre dossier est chiffré et ne s'ouvre que dans votre navigateur. L'extension reçoit les cases à remplir, jamais votre mot de passe. Elle ne les enregistre pas et n'envoie aucun montant à Limpidia. Elle n'agit que sur Limpidia et sur le simulateur officiel.

CE QU'IL FAUT
Un compte Limpidia et la formule payante Plus : un seul paiement par saison, sans abonnement, remboursable pendant 14 jours. Le dossier et le calcul de l'impôt sont gratuits. Prix et conditions de vente : https://impots.lucaprc.fr/tarifs

Limpidia est un service indépendant. Il n'est ni édité, ni approuvé par l'administration fiscale, et n'a aucun lien avec elle.
```

## Confidentialité

**Objectif unique**

```text
Remplir les formulaires officiels de l'impôt sur le revenu, sur impots.gouv.fr, avec les cases du dossier que l'utilisateur a préparé sur Limpidia.
```

**Autorisation `offscreen`**

```text
Au clic sur « Remplir la page », l'extension charge une page de notre propre site, impots.lucaprc.fr, dans un document invisible. Cette page déchiffre le dossier de l'utilisateur dans son navigateur et transmet à l'extension les cases à remplir. Le document est fermé aussitôt. Sans cette autorisation, il faudrait ouvrir un onglet à chaque remplissage.
```

**Accès à l'hôte (impots.lucaprc.fr et simulateur-ir-ifi.impots.gouv.fr)**

```text
impots.lucaprc.fr est notre site : l'extension y vérifie que l'utilisateur est connecté et a la formule Plus, puis y lit son dossier à sa demande. simulateur-ir-ifi.impots.gouv.fr est le simulateur officiel : l'extension y affiche sa carte et y remplit les cases. Elle n'agit sur aucun autre site.
```

**Code distant** : non. Tout le code de l'extension est dans le paquet. La page de notre site chargée dans le document invisible reste une page web dans un cadre : elle n'a pas accès aux API de l'extension, sauf l'envoi du dossier.

**Données utilisées** : cocher « Informations personnelles » (situation de famille, année de naissance) et « Informations financières et de paiement » (revenus et charges). Ne pas cocher les autres. Puis cocher les trois engagements : pas de vente, pas d'usage étranger à l'objectif, pas d'usage pour le crédit.

**Règles de confidentialité** : https://impots.lucaprc.fr/confidentialite

## Diffusion

- Visibilité : « Non répertoriée » tant que la vente n'est pas ouverte, puis « Publique ».
- Régions : toutes, pour les Français de l'étranger.
- Achats : l'extension contient des fonctions payantes.
- Statut : commerçant. L'adresse et les coordonnées vérifiées sont alors visibles sur la fiche.

## Instructions de test

Créer d'abord un compte réservé à l'examen, avec Plus et un dossier inventé. Ses identifiants ne s'écrivent que dans le tableau de bord.

```text
The extension needs a Limpidia account with the paid plan. This test account has it, with an invented tax file.

Email: [ADDRESS]
Password: [PASSWORD]

1. Open https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/simplifie/index.htm
2. The Limpidia card opens at the top right. Click "Se connecter" and sign in with the account above.
3. Click "Revenir au simulateur". The form fills in by itself, and each filled box is outlined in copper.
4. To run it again, click "Remplir à nouveau". Nothing is ever submitted: the user reviews the page and clicks "Valider".
```

## Images

- Icône 128 × 128 : `extension/icon-128.png`.
- Captures 1280 × 800, faites avec un foyer inventé : carte prête, remplissage en cours, page remplie, dossier Limpidia.
- Petite vignette 440 × 280 et bannière 1400 × 560 : logo et cases remplies, sans texte ni symbole de l'administration.
