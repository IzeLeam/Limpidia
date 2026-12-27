---
name: Limpidia
description: Calcul de l'impôt sur le revenu présenté comme un relevé, où chaque euro a sa ligne. « Chaque euro s'explique. »
colors:
  encre: "#0b3026"
  ivoire: "#fcf7ed"
  papier: "#fffcf6"
  champ: "#fffdf8"
  gris-encre: "#55675f"
  filet-papier: "#e6dccc"
  filet-cuivre: "#d9b799"
  bord-champ: "#cbbda7"
  cuivre: "#b57142"
  cuivre-texte: "#8e5229"
  lavis-cuivre: "#f6e8da"
  sauge: "#a6c6aa"
  lavis-sauge: "#e3ede0"
  encre-survol: "#154a3b"
  favorable: "#2e6b4a"
  alerte: "#b42318"
  nuit: "#081f1a"
  nuit-papier: "#0b2a22"
  ivoire-nuit: "#f3ede1"
  gris-nuit: "#9db3a8"
  filet-nuit: "#1d3a32"
  filet-cuivre-nuit: "#6e4c35"
  bord-champ-nuit: "#2f5248"
  champ-nuit: "#0a2620"
  cuivre-nuit: "#d4936a"
  cuivre-texte-nuit: "#dba27c"
  lavis-cuivre-nuit: "#2a2419"
  lavis-sauge-nuit: "#143a30"
  sauge-survol: "#bfd8c2"
  alerte-nuit: "#f0907f"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(3rem, 7vw, 6rem)"
    fontWeight: 420
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.25rem, 3.4vw, 3rem)"
    fontWeight: 450
    lineHeight: 1.08
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "22px"
    fontWeight: 450
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  phrase:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.5rem, 2.55vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "-0.01em"
  total:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(44px, 4.6vw, 64px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"lnum\", \"tnum\""
  montant:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "\"lnum\", \"tnum\""
  body:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-saisie:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.3
  code-case:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  trait: "2px"
  angle: "3px"
  encart: "4px"
spacing:
  serre: "8px"
  champ: "16px"
  section: "22px"
  colonnes: "clamp(40px, 5vw, 96px)"
  gouttiere: "clamp(1.25rem, 4vw, 4.5rem)"
  bande: "clamp(4rem, 10vh, 7rem)"
components:
  button-primary:
    backgroundColor: "{colors.encre}"
    textColor: "{colors.ivoire}"
    typography: "{typography.body-saisie}"
    rounded: "{rounded.angle}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.encre-survol}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.angle}"
    padding: "0 20px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.lavis-cuivre}"
  input:
    backgroundColor: "{colors.champ}"
    textColor: "{colors.encre}"
    typography: "{typography.body-saisie}"
    rounded: "{rounded.angle}"
    padding: "0 12px"
    height: "44px"
  input-saisie:
    backgroundColor: "{colors.champ}"
    textColor: "{colors.encre}"
    rounded: "{rounded.angle}"
    padding: "0 11px"
    height: "40px"
  input-modifie:
    backgroundColor: "{colors.lavis-cuivre}"
    textColor: "{colors.encre}"
  champ-phrase:
    textColor: "{colors.encre}"
    typography: "{typography.phrase}"
    rounded: "{rounded.trait}"
  champ-phrase-hover:
    backgroundColor: "{colors.lavis-cuivre}"
  variante:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.angle}"
    padding: "0 14px"
    height: "40px"
  variante-active:
    backgroundColor: "{colors.lavis-cuivre}"
    textColor: "{colors.cuivre-texte}"
  total-releve:
    textColor: "{colors.encre}"
    typography: "{typography.total}"
  bande-encre:
    backgroundColor: "{colors.encre}"
    textColor: "{colors.ivoire}"
  bande-encre-bouton:
    backgroundColor: "{colors.ivoire}"
    textColor: "{colors.encre}"
    rounded: "{rounded.angle}"
    padding: "0 28px"
    height: "48px"
  barre-impot:
    backgroundColor: "{colors.encre}"
    textColor: "{colors.ivoire}"
    padding: "12px clamp(1.25rem, 4vw, 4.5rem)"
---

# Design System: Limpidia

## Overview

**Creative North Star : « Le relevé limpide »**

Limpidia se lit comme un relevé de compte imprimé sur un papier de valeur. Le fond est un papier ivoire, l'encre est verte, et les seules décorations viennent des documents comptables : des filets cuivre au trait fin, un filigrane guilloché sauge comme sur un chèque, et un double trait sous chaque total. Les chiffres sont les personnages principaux. Ils sont composés en Newsreader, avec des chiffres alignés et de même chasse, et occupent la place qu'un autre produit donnerait à une illustration.

Le calcul se montre au lieu de s'affirmer. Sur l'accueil, une phrase dont les blancs sont des champs alimente une équation en pleine largeur (salaires, abattement, revenu net, barème, impôt). Dans l'application, le formulaire de saisie et le relevé se font face, et le relevé détaille chaque ligne jusqu'au total doublement souligné. Le rythme vient des filets : les sections s'ouvrent sous un filet cuivre, les lignes se séparent par un filet papier, et rien n'est mis en boîte.

Le système refuse ce que PRODUCT.md exclut : l'esthétique « IA » (dégradés néon, halos, blobs, 3D), l'imagerie administrative (Marianne, drapeau, bâtiments) et la fausse urgence. Il refuse aussi le défaut de la catégorie : un hero de fintech avec une capture d'écran, suivi de trois cartes à icône. Le thème sombre n'inverse pas le papier en noir pur. Il passe en Nuit, un vert très sombre issu de la charte, avec la sauge comme couleur d'action.

**Key Characteristics:**
- Papier ivoire, encre verte, filets cuivre de 1px, aucune ombre.
- Newsreader pour les titres et les montants (chiffres alignés), Source Sans 3 pour l'interface.
- Les totaux portent un double trait comptable de 4px.
- Un filigrane de ruban guilloché sauge sous l'équation de l'accueil, dans la bande Encre et sur le panneau de connexion.
- Des bandes Encre pleine largeur, qui restent Encre dans les deux thèmes, portent le chiffrement et la clôture.
- Les angles sont presque droits (3px), comme le coin d'un formulaire imprimé.

## Colors

La palette compte cinq couleurs de charte (Encre, Ivoire, Sauge, Cuivre, Nuit). Toutes les autres teintes en dérivent pour tenir le contraste AA dans chaque thème.

### Primary
- **Encre** (#0b3026) : le texte, les titres, les montants, le bouton principal, la bande pleine largeur, le panneau de connexion et la barre d'impôt mobile. Au survol, le bouton passe à **Encre survol** (#154a3b).
- **Ivoire** (#fcf7ed) : le fond de page, ainsi que le texte posé sur l'Encre. Les surfaces au-dessus du fond sont en **Papier** (#fffcf6) et les champs en **Champ** (#fffdf8).

### Secondary
- **Cuivre** (#b57142) : la couleur des filets et des repères. C'est elle qui souligne les champs de la phrase-calculateur, trace les chevrons des listes et le curseur de saisie, et borde les cases modifiées. Elle ne sert pas au texte courant. Pour le texte cuivre (opérateurs de l'équation, codes de case 1AJ, numéros de section, « paramètres provisoires », valeurs changées par une variante), on utilise **Cuivre texte** (#8e5229).
- **Filet cuivre** (#d9b799) : le filet hairline de l'en-tête, des sections et des soulignements de liens.
- **Lavis cuivre** (#f6e8da) : le fond d'un champ survolé ou modifié, d'une variante active ou d'un bouton discret survolé.

### Tertiary
- **Sauge** (#a6c6aa) : le filigrane guilloché et l'anneau de focus (2px), qui est le même partout. Le **Lavis sauge** (#e3ede0) sert à la sélection de texte. En thème sombre, la sauge devient la couleur d'action (bouton principal, solde favorable).

### Neutral
- **Gris encre** (#55675f) : libellés, aides, légendes et texte secondaire.
- **Filet papier** (#e6dccc) : les filets entre les lignes de tableau et les cellules du relevé.
- **Bord de champ** (#cbbda7) : le contour des champs, des boutons secondaires et des variantes.
- **Favorable** (#2e6b4a) et **Alerte** (#b42318) : sens d'un écart (impôt en baisse, impôt en hausse) et erreurs. Ces deux couleurs ne servent jamais à décorer.

### Thème sombre (Nuit)
Le fond est **Nuit** (#081f1a), les surfaces **Nuit papier** (#0b2a22) et le texte **Ivoire nuit** (#f3ede1). Le texte secondaire est en **Gris nuit** (#9db3a8), les filets en **Filet nuit** (#1d3a32) et **Filet cuivre nuit** (#6e4c35). Le cuivre s'éclaircit en **Cuivre nuit** (#d4936a) et **Cuivre texte nuit** (#dba27c), l'alerte en **Alerte nuit** (#f0907f). Le bouton principal passe en Sauge sur texte Nuit, avec **Sauge survol** (#bfd8c2). L'opacité du filigrane descend de 0.9 à 0.4.

### Named Rules
**The Copper Is a Rule Rule.** Le cuivre trace et signale (filets, soulignements, chevrons, cases modifiées, mentions provisoires). Il n'est jamais un fond plein et jamais la couleur d'une erreur. Une mention qui demande de la prudence sans être une faute (« paramètres provisoires ») s'écrit en Cuivre texte, pas en Alerte.

**The Encre Band Rule.** La bande Encre de l'accueil et le panneau de connexion restent Encre (#0b3026) sur Ivoire (#fcf7ed) dans les deux thèmes. C'est un objet imprimé, pas une surface de thème.

**The Red Means Money Rule.** L'Alerte ne marque que deux choses : une erreur, ou un écart qui augmente l'impôt. Un écart qui le diminue est en Favorable.

## Typography

**Display Font :** Newsreader (repli Georgia, serif), avec l'axe d'optique et l'italique. C'est un serif de presse, calme, qui sert aux titres, aux phrases de l'accueil et à tous les montants.
**Body Font :** Source Sans 3 (repli system-ui), un sans humaniste et lisible en petite taille, qui sert à toute l'interface.

Les montants sont toujours en Newsreader avec `font-variant-numeric: lining-nums tabular-nums` (utilitaire `chiffre`), pour que les colonnes s'alignent à l'euro près. Les titres passent par l'utilitaire `titre` (Newsreader 450, interlettrage -0.012em, interligne 1.08, `text-wrap: balance`).

### Hierarchy
- **Display** (Newsreader italique 420, clamp(3rem, 7vw, 6rem), interligne 0.98, -0.025em) : la signature de l'accueil seulement. Le panneau de connexion la reprend en italique à clamp(3rem, 4.6vw, 4.75rem).
- **Headline** (Newsreader 450, clamp(2.25rem, 3.4vw, 3rem), interligne 1.08) : le titre H1 des pages membres (Mon dossier, Comparaisons, Compte, Utilisateurs). Les titres de section de l'accueil montent à clamp(2.25rem, 4.2vw, 4rem) en 420, la clôture à clamp(2.75rem, 6vw, 5.25rem).
- **Title** (Newsreader 450, 22px ; 21px pour les sections du formulaire, 20px en italique pour les intertitres du relevé) : les titres de section.
- **Phrase** (Newsreader 400, clamp(1.5rem, 2.55vw, 2.5rem), interligne 1.45) : la phrase-calculateur, sur 34em au plus.
- **Total** (Newsreader 500, clamp(44px, 4.6vw, 64px), interligne 1) : le montant de l'impôt, toujours doublement souligné. Sur l'accueil, le total de l'équation monte à clamp(2.25rem, 3.9vw, 3.75rem) en 520.
- **Montant** (Newsreader 400, 16.5px dans les tableaux ; 24px en 500 pour les chiffres clés ; clamp(1.5rem, 2.3vw, 2.3rem) pour les étapes de l'équation) : chaque ligne chiffrée.
- **Body** (Source Sans 3 400, 16px/1.5 ; 15px/1.45 dans le simulateur) : le texte courant et les champs. Les paragraphes sont limités à 58 à 72ch.
- **Label** (Source Sans 3 400, 13 à 14px, Gris encre) : libellés de champs, en-têtes de tableau, étiquettes des chiffres clés.
- **Code de case** (Source Sans 3 700, 12px, +0.02em, Cuivre texte) : le code officiel de la case (0DA, 1AJ, 7UF), placé en ligne avec son libellé pour recopier la déclaration.

### Named Rules
**The Label Under the Number Rule.** Un montant se lit d'abord, son libellé vient dessous, en Label Gris encre. Aucun surtitre, petite capitale espacée ou « eyebrow » ne se place au-dessus d'un titre ou d'un montant.

**The Aligned Figures Rule.** Tout nombre affiché comme une valeur (montant, taux, parts, code saisi) utilise des chiffres alignés et de même chasse.

## Layout

La largeur de page est l'utilitaire `cadre` : 100 % jusqu'à 1680px, centré, avec une gouttière de clamp(1.25rem, 4vw, 4.5rem). Les éléments prennent la place disponible et les textes gardent leur mesure (lede 34ch, paragraphes 58 à 72ch).

- **Accueil** : à partir de 1024px, l'ouverture est une grille 1.7fr / minmax(18rem, 1fr). Le titre est à gauche et le lede est aligné sur le bord droit de la page. La phrase-calculateur suit, puis l'équation en pleine largeur (étapes à gauche, total à droite derrière un filet cuivre vertical), puis les variantes et l'appel sous un filet cuivre. Ce premier écran occupe toute la hauteur de la fenêtre ; les trois chiffres viennent dessous, puis les scènes en pleine largeur, avec un padding vertical de clamp(3rem, 8vh, 5rem).
- **Simulateur** (dossier, comparaison) : la saisie d'abord. Une grille formulaire minmax(0, 1fr) et relevé clamp(320px, 27vw, 420px), séparés par clamp(44px, 4.5vw, 80px). À partir de 1100px, les cases du formulaire vont par deux, champs alignés d'une colonne à l'autre. Le relevé est collant (top 24px). Sous 920px, tout passe en une colonne et une barre d'impôt Encre se colle en bas de l'écran.
- **Pages membres** : H1, lede éventuel, puis des sections ouvertes sous un filet cuivre (`border-top 1px` en Filet cuivre, `padding-top 20px`). Le Compte les répartit sur deux colonnes à partir de 1024px (espacement 64px / 48px).
- **Connexion** : à partir de 1024px, une grille 5fr / 6fr, avec le panneau Encre à gauche et le formulaire à droite sur 24rem au plus.
- **Pages légales** : une colonne centrée de 50rem, titre compris, texte de 18px.
- **Téléphone** : rien n'élargit la page (`overflow-x: clip` sur `html` et `body`, `hidden` pour les Safari d'avant iOS 16). Une entrée animée glisse de moins que la marge. Dans le guide, le bandeau de l'offre disparaît.
- **Rythme** : 16px entre les champs, 22px en haut d'une section du formulaire, 8px dans les grilles de cases. Les marges de section s'expriment en clamp() sur la hauteur de la fenêtre.
- **Points de rupture observés** : 640px (`sm`, en-tête), 900px (l'équation devient un relevé vertical), 920px (le simulateur passe en une colonne), 1024px (grilles à deux colonnes), 1100px (cases du formulaire par deux).

### Named Rules
**The Hairline Section Rule.** Une section s'ouvre sous un filet cuivre de 1px et s'en tient là : pas de fond, pas de bordure sur les quatre côtés, pas d'ombre. Les lignes à l'intérieur d'une section se séparent par un filet papier de 1px.

## Elevation & Depth

Le système est plat. Aucune `box-shadow` n'existe dans le code. La profondeur vient de trois moyens :
1. **Les filets**, cuivre pour ouvrir une section, papier pour séparer les lignes, et le double trait Encre pour clore un total.
2. **Le ton** : la bande Encre et la barre d'impôt mobile sont les seuls aplats sombres en thème clair.
3. **Le filigrane** (`public/filigrane.svg`), un ruban guilloché sauge en trait de 1px. Il est posé sous l'équation (opacité de thème × 0.6 sur ordinateur, × 0.35 sur mobile), dans la bande Encre (0.2), sur le panneau de connexion (0.3) et, en miroir, entre la comparaison et le remplissage (tracé de droite à gauche). Il se trace de gauche à droite en 2.4s à l'arrivée.

**Shadow Vocabulary :** aucune.

### Named Rules
**The Double Rule Rule.** Un total se ferme par `border-bottom: 4px double` dans la couleur du texte : l'impôt du relevé, le total de l'équation et la dernière ligne des tableaux. Les sous-totaux prennent un filet simple de 1px au-dessus. Le double trait est réservé aux totaux.

**The Watermark Stays Behind Rule.** Le filigrane ne passe jamais devant un chiffre au point de gêner sa lecture. Plus l'écran est étroit, plus il s'efface.

## Shapes

Les angles sont presque droits : 3px pour les boutons, champs, variantes et liens de navigation, 2px pour le soulignement des champs de phrase, des intitulés repliables et de l'anneau du logo. Les traits mesurent 1px pour les filets et les contours, 1.6px pour les pictogrammes et les chevrons, et 2px pour le soulignement des champs de la phrase et du lien de navigation actif.

Les pictogrammes de la charte (Dossier, Calcul, Variantes, Sécurité, dans `components/pictos.tsx`) sont dessinés au trait unique de 1.6px sur une grille de 32, avec des bouts arrondis et la couleur du texte. Seul le cadenas est toujours en cuivre : il signale ce que Plus ouvre et ce qui est gardé sous clé. Les chevrons des listes déroulantes et des sections repliables sont en cuivre.

**Assets de marque et provenance :**
- `public/marque.svg` (logotype au L calligraphique) et `public/monogramme.svg` (L à trois traits) : vectorisations potrace de `docs/charte-graphique.webp`. Ils sont affichés en masque CSS (`.marque`, `.monogramme`) et prennent donc la couleur du texte.
- `public/filigrane.svg` : généré, deux rubans sauge torsadés en trait de 1px.
- `app/icon.svg` : le L à paraphe du logotype, en Ivoire sur un carré Encre arrondi (rayon de 300 sur 1600).
- `app/favicon.ico` (16 et 32px), `app/apple-icon.png` (180px) et `app/opengraph-image.png` (1200×630) : rendus depuis ces SVG avec Chromium. L'image de partage porte la signature en Newsreader italique.

## Components

### Buttons
*Des boutons nets, presque carrés, à l'encre.*
- **Forme** : 44px de haut, padding horizontal de 20px, angle de 3px, Source Sans 3 600 à 15px (+0.01em), contour de 1px.
- **Primaire** (`.btn-primary`) : fond et contour Encre, texte Ivoire. Au survol, fond Encre survol. En thème sombre, fond Sauge et texte Nuit.
- **Secondaire** (`.btn`) : transparent, avec un contour Bord de champ qui passe en Encre au survol.
- **Discret** (`.btn-quiet`) : sans contour, avec un fond Lavis cuivre au survol. Il sert au bouton de thème (40×40px).
- **Destructif** : un `.btn` en texte Alerte, dont le contour passe en Alerte au survol. Il n'existe pas de bouton plein rouge.
- **États** : focus en anneau Sauge de 2px décalé de 2px, désactivé à 50 % d'opacité, transitions de 150ms.
- **Sur la bande Encre** : fond Ivoire, texte Encre, 48px de haut, padding de 28px, survol Sauge.

### Inputs
*Des cases de formulaire fiscal, sobres et alignées à droite quand elles portent un montant.*
- **Champ** (`.input`) : 44px, fond Champ, contour Bord de champ de 1px, angle de 3px, 15px. Au focus, le contour passe en Encre et l'anneau Sauge apparaît. Un champ invalide (`aria-invalid`) a un contour Alerte.
- **Champ de saisie** (dans `.simu`) : 40px, padding de 11px. Les montants sont alignés à droite avec un suffixe « € » en Gris encre. Au survol, le contour passe en Gris encre. Un champ désactivé est transparent avec un contour en tirets.
- **Liste déroulante** : sans apparence native, avec un chevron cuivre de 11 à 12px à droite.
- **Case modifiée** (comparaisons) : contour Cuivre, fond Lavis cuivre, libellé en Cuivre texte, et un lien « rétablir » souligné de Filet cuivre.
- **Code à usage unique** : six cases de 56px, montant en Newsreader 28px, case courante bordée d'Encre avec un curseur cuivre.

### Navigation
- **Trois places, une par nature** : une section de l'outil va dans l'en-tête (`nav-membre.tsx`), l'action d'une page à droite de son titre (`entete-page.tsx`), ce qui touche à la personne dans le menu du compte (`menu-compte.tsx`). Jusqu'à six sections ; au-delà, une colonne à gauche.
- **En-tête** (`SiteHeader`) : logotype de 30px de haut, sections, puis un filet cuivre de 1px qui s'étend jusqu'aux actions, comme l'en-tête de la charte. Le visiteur voit « Tarifs » (dès 640px), le bouton de thème, « Se connecter » en discret et « Commencer gratuitement » en primaire de 40px ; le membre voit « Passer à Plus » s'il ne l'a pas, et son initiale cerclée de cuivre. Sur téléphone, il tient sur une ligne : les sections passent dans le menu, et « Se connecter » s'écrit « Connexion ».
- **Menu du compte** : 288px, fond Papier, contour Bord de champ, angles de 6px, sans ombre. Il s'ouvre et se ferme en 200 ms (fondu, légère montée). Sur téléphone, le bouton devient un burger et le menu commence par les sections. Nom et adresse, formule, compte, thème en trois icônes, déconnexion en dernier. Échap, clic ou focus dehors le ferment.
- **Liens membres** : 15px en Gris encre, qui passent en Encre au survol. Le lien de la page courante est en Encre 600, souligné de 2px en cuivre avec un décalage de 7px.
- **Liens de texte** (`.lien`) : en 600, soulignés d'un Filet cuivre de 1px décalé de 4px. Au survol, le soulignement passe en Encre.

### Formules

- **Côte à côte** : « Gratuit » ouvert sous un filet cuivre, « Plus » en bloc Encre dans les deux thèmes, bouton Ivoire. Prix en Newsreader, lu chez Stripe. Trois points au plus par formule.
- **Offre de lancement** : tant qu'il reste des places, un bandeau Encre de 44px en haut des pages de qui n'a pas Plus (`components/bandeau.tsx`), et sur la carte Plus : l'étiquette « Offre des 50 premiers » à côté du titre, l'ancien prix barré à gauche, à demi effacé et un peu plus petit, le prix payé à la même taille que le « 0 € », puis le nombre de places qui restent et le prix d'après. La remise est dans le bouton. Le nombre est toujours le vrai. Pas de jauge ni de compte à rebours.
- **Boutons d'appel** : chacun dit ce qu'on obtient. « Commencer gratuitement » (en-tête, formule gratuite), « Créer mon dossier gratuit » (sous la démonstration), « Calculer mon impôt » (clôture), « Passer à Plus », avec la remise (carte Plus). « Se connecter » ne sert qu'à qui a déjà un compte.
- **Fonction réservée** : jamais une page vide avec un bouton. À gauche, un aperçu calculé sur le dossier du membre, le reste marqué « Avec Plus » ; à droite, le bloc Plus et l'achat en un clic. Pas de fenêtre surgissante, pas de compte à rebours, pas de gain promis.

### Phrase-calculateur (signature)
*Une phrase dont les blancs sont des champs.* Les champs `.champ-phrase` s'insèrent dans la phrase Newsreader et sont soulignés de 2px en cuivre. Le montant est aligné à droite et garde la largeur de sa plus longue valeur (150 000), mesurée par une valeur invisible dans la même cellule (`.cellule`, `.mesure`) : changer un paramètre ne fait jamais bouger la phrase. Pas de liste déroulante dans la phrase : la situation est une bascule (`.bascule`), dont les deux mots restent visibles et où le choisi passe à l'encre et se souligne de cuivre ; les enfants se règlent avec un compteur (`.compteur`), où seul le chiffre souligné change entre deux boutons ronds − et + (zone de toucher élargie, effacés mais focusables aux bornes). « enfant » s'accorde seul dans une place réservée au pluriel, calée à droite. Le soulignement du salaire est lui-même un curseur (`.glissiere .curseur`), du SMIC (18 000 €) à 150 000 € par pas de 1 000 €, sans bornes affichées : rail de 2px cuivre jusqu'au pouce puis filet clair, pouce de 16px cerclé de cuivre. Le montant n'est pas un champ de saisie : pas de fond ni de cadre au survol, le focus clavier se montre par un anneau Sauge autour du pouce. L'interligne de la phrase (1.85) laisse la place au pouce. Démonstration automatique : 2,5 s après l'arrivée, la mascotte entre par la droite de la page, va vers une commande, appuie (onde cuivre, lavis cuivre sur l'élément) et change un seul paramètre, puis s'écarte de 30 à 60px au hasard comme une main qui se relâche (1,4 s, lente au départ et à l'arrivée) ; seul le bout rétrécit à l'appui, jamais la position ; elle a un peu de vie : elle respire (échelle 1,07 sur 3,4 s) et cligne des yeux toutes les 4,7 s ; après son geste elle regarde le total ; sur le salaire, elle tient le pouce et le fait glisser en 1,6 s. Un geste toutes les 4,5 s (5,5 s après une variante). Elle s'arrête au premier vrai contact avec une commande (clic, toucher, touche ; le survol ne compte pas), reprend 60 s après le dernier contact, se suspend hors écran ou onglet caché, ne joue jamais avec « réduire les animations », et coupe l'annonce du total aux lecteurs d'écran tant qu'elle tourne. Le même langage sert au nom modifiable d'une comparaison (`.titre-editable`).

### Équation (signature)
L'équation a toujours les mêmes cinq étapes, dans le même ordre : salaires, abattement, revenu net imposable, barème (montré par son graphique), décote, réductions et crédits. Une étape à zéro reste affichée. Les étapes occupent cinq colonnes égales, et le total a une colonne réservée à six chiffres, alignée à droite. Un montant qui s'allonge ne pousse donc jamais ses voisins, et la ligne d'écart d'une variante a sa place réservée sous le total. Chaque étape montre son opérateur en Cuivre texte, son montant en Newsreader 500 et son libellé dessous en Gris encre. Le total est séparé des étapes par un filet cuivre vertical et doublement souligné. Les étapes entrent en 500ms (fondu et montée de 0.35rem). Sous 1024px, l'équation devient un relevé vertical, avec un libellé à gauche, le montant à droite dans une colonne de largeur fixe et un filet papier entre les lignes. L'étape « Barème » n'a pas de libellé écrit (il reste pour les lecteurs d'écran) : à sa place, un barème en retrait (une marche par tranche, hauteur selon le taux, remplissage Encre selon le quotient). Toutes les tranches sont à 40 % d'opacité, sauf celle où tombe le quotient, nette et avec son taux en Cuivre texte. Les taux sont posés sous les barres sans compter dans la largeur, et chaque libellé réserve deux lignes : rien ne se décale.

### Variantes
Les boutons de variante font 40px avec un contour Bord de champ de 1px et un angle de 3px. Une variante active (`aria-pressed`) prend un fond Lavis cuivre, un contour Cuivre et un texte Cuivre texte en 600. Une valeur qui change entre le dossier et la variante passe en Cuivre texte, et l'écart s'écrit en Favorable ou en Alerte. Les suggestions de comparaison sont des boutons de 36px au contour en tirets.

### Relevé
Le relevé s'ouvre sur le total Newsreader doublement souligné, avec son libellé dessous, et se ferme par un filet cuivre. Viennent ensuite quatre chiffres clés, deux par deux, séparés par des filets papier, puis « Détail du calcul », replié. Les tableaux ont des lignes de 8px séparées par un filet papier, des montants alignés à droite en Newsreader, des sous-lignes en retrait de 16px en Gris encre, un sous-total sous un filet Encre de 1px et un total sous un double trait de 4px. Les intertitres sont en Newsreader italique. Une comparaison s'ouvre sur son seul écart signé (« − 380 € »), en Favorable ou en Alerte, puis ne liste que les chiffres qui changent.

### Guide de remplissage (signature)
*Une question à la fois, et le relevé qui s'écrit à côté* (`.guide`, `app/guide.css`). La question est en Newsreader italique (2.125 à 3.75rem), sans numéro ni surtitre. Elle entre en 520ms du côté où l'on va (36px, léger flou), et de l'autre côté au retour.
- **Progression** : le ruban guilloché, presque effacé, se trace à pleine opacité de gauche à droite à mesure des réponses, avec un fondu au bout . En haut, un trait de 6px par question, séparés par des espaces : une seule progression cuivre les traverse l'un après l'autre en 560ms, sur la même courbe que l'entrée de la question, et s'arrête à 20 % de l'étape en cours (elle n'est donc jamais vide). Seule l'étape en cours est nommée, sous son trait, en 14px. Cocher une ligne ouvre un trait de plus.
- **Actions** : « Continuer » et « Passer », rien d'autre. Une question à chiffre passée revient à la fin, dans « À compléter ». « Finir plus tard » reste en haut à droite, cerné.
- **Choix** : boutons de 68px au contour Bord de champ, libellé Newsreader 21px. Le choix pris suit le langage des variantes, avec un soulignement cuivre qui se trace en 380ms avant de passer à la suite.
- **Liste à cocher** : lignes de 52px séparées par un filet papier, case de 22px dont la coche se trace au trait.
- **Montant** : chiffre Newsreader jusqu'à 3.75rem posé sur un trait cuivre de 2px, qui devient le rail d'un curseur pour les salaires. Les nombres d'enfants reprennent le compteur de l'accueil (`app/commandes.css`).
- **Relevé** : le total, doublement souligné, reste en place et défile vers sa nouvelle valeur ; les lignes s'ajoutent dessous, chacune avec son effet sur l'impôt (Favorable quand il baisse), et ramènent à leur question. Sous 920px il attend l'écran de fin, et une barre Encre garde l'impôt en vue.

### Mascotte (signature)
*Le bout d'encre de l'accueil, devenu l'interlocuteur du membre* (`lib/mascotte.ts` pour le comportement, `components/mascotte.tsx` et `app/mascotte.css` pour le corps). C'est la seule mascotte du site : un rond d'encre translucide de 30px à deux yeux, sans bouche, sans membres, sans nom affiché.
- **Un seul comportement** (`animer`, dans `lib/mascotte.ts`), que les pages pilotent (`va`, `appuie`, `glisse`, `flane`, `sors`) sans jamais le réécrire. Elle regarde sa cible 0,3 s, y va d'un trait courbe et finit sur sa lancée, sans saut. Pendant un geste elle ignore la souris ; ensuite elle garde les yeux sur sa destination ou sur le résultat 1,7 s, puis regarde la souris, même immobile.
- **Allure** : la durée d'un trajet de 400px, réglée en dur par chaque page. Accueil 900ms (vif), guide 900ms, formulaire 1200ms (posé).
- **Dans le formulaire** : elle entre par un bord et se balade de place en place, avec 3 à 6 secondes de repos entre deux trajets : le blanc à droite des intitulés, la gouttière avant le relevé. Elle vit dans la page : si on défile, elle reste où elle est.
- **Sur une case** : chaque libellé porte à droite un « ? » Newsreader en Cuivre texte. Au clic, elle presse le pas (allure 700ms, par le bord de l'écran si elle était hors de vue), se pose sur le « ? » avec une onde cuivre, et sa bulle s'ouvre à droite (au-dessus sous 920px), sur Lavis sauge cerné d'un filet Sauge de 1px. La bulle passe par-dessus la page : le formulaire ne bouge jamais. Elle reste le temps de lire et se ferme quand on touche autre chose que sa case, au second clic ou avec Échap. Une ligne de grille n'a qu'un « ? ».
- **Les yeux** : toujours identiques, posés sur des pixels entiers ; seul le disque respire.
- **Ce qu'elle dit** (`lib/fiscal/explications.ts`) : une question tirée de la vie courante en Newsreader (« Avez-vous payé une femme de ménage… ? », 90 signes au plus), puis ce que la case change et où trouver le chiffre (215 signes au plus). Pas de terme fiscal sans exemple ; les montants viennent du millésime.
- **Dans le guide** : elle se tient à gauche de ce qu'elle dit ; où trouver le chiffre se déplie à la demande.
- **Règles** : au repos elle ne recouvre jamais un montant ni un texte, et il n'y en a qu'une à l'écran. Avec « réduire les animations », elle se pose une fois, sans trajet, et ne suit pas la souris.
- **Conséquence** : le formulaire n'a plus de texte d'aide permanent. Ne restent affichées que les alertes qui dépendent de la saisie ou du millésime (`Alerte`, en Cuivre texte).

### Sections repliables
Les sections du formulaire sont des `details` ouverts. L'intitulé est en Newsreader 21px, précédé de son numéro en italique Cuivre texte, avec à droite un chevron cuivre en trait de 1.6px qui pivote en 200ms. La première section s'ouvre sous un filet cuivre, les suivantes sont séparées par un filet papier.

### Bande Encre (signature)
Deux aplats Encre rythment l'accueil : le chiffrement, puis la clôture avec le filigrane à 0.2, suivie du pied de page (logotype Ivoire, liens légaux, mention indicative). Titre Newsreader, partie en italique en Sauge.

### Scènes de l'accueil (signature)
Sous le héros, chaque section tient en un titre de deux temps (le second en italique, Cuivre texte ou Sauge), une ou deux phrases à droite, et une scène en pleine largeur que le visiteur peut manipuler. Les sections sont serrées : clamp(3rem, 8vh, 5rem) en haut et en bas. Dans l'ordre :
- **Trois chiffres** (`.preuves`), centrés, sans filet, juste sous le premier écran : inscrits, clients de la saison, 0 €. Vrais effectifs lus en base, arrondis vers le bas (`lib/palier.ts` : 158 donne « 150+ », 12 « 10+ », chacun masqué sous 10). Ils comptent depuis zéro en 1,4 s.
- **Dossier sous clé** (bande Encre) : un seul bloc et un cadenas cuivre à faire glisser. À sa gauche, « Votre navigateur », le papier et ses valeurs réglables ; à sa droite, « Notre serveur », le même dossier réellement chiffré (AES-256-GCM dans le navigateur). Chaque valeur modifiée verdit sa ligne et affiche « Enregistré » pendant 2,2 s, et sa ligne chiffrée se réécrit.
- **Comparaison** : des idées à cocher (« Et si… »), et l'impôt du dossier au-dessus de l'impôt avec ces changements, à la même échelle. L'écart est rouge s'il dépasse, vert s'il se retire. Les montants viennent du moteur.
- **Remplissage** : un navigateur ordinaire (onglet, adresse, extension) dont la page se remplit seule. Ni logo ni marque de l'administration dans la page.

**Régie** (`components/accueil/regie.tsx`) : une seule mascotte pour la page, 30px partout, Sauge presque pleine dans les bandes Encre. Ses gestes sont ceux de `lib/mascotte.ts`. Elle représente le visiteur : elle ne fait que des gestes humains (saisir, cliquer, relire), jamais ce que le logiciel fait seul. La section qui croise le milieu de l'écran devient sa scène ; elle y va, joue les gestes en boucle, sort par le bord le plus proche dès qu'on touche une commande et revient après 60 s. Première entrée par la droite.
**Arrivées** : les titres montent mot à mot de derrière un cache (`.leve`, 900ms, 70ms d'écart), les blocs montent de 28px en fondu (`.entre`, 1100ms), quand leur haut passe 88 % de la hauteur d'écran, une seule fois. Sans script ou avec « réduire les animations », tout est affiché d'emblée dans son état final.

## Do's and Don'ts

### Do:
- **Do** ouvrir chaque section sous un filet cuivre de 1px (Filet cuivre #d9b799 ; #6e4c35 sur Nuit) et séparer les lignes par un filet papier (#e6dccc).
- **Do** fermer chaque total par un double trait de 4px dans la couleur du texte, et placer le libellé du montant dessous.
- **Do** composer tous les montants en Newsreader avec des chiffres alignés et de même chasse (`chiffre`).
- **Do** utiliser l'anneau de focus Sauge de 2px partout, sans exception.
- **Do** écrire en Cuivre texte (#8e5229) les mentions de prudence qui ne sont pas des erreurs, comme « paramètres provisoires ».
- **Do** effacer le filigrane à mesure que l'écran rétrécit (× 0.6 sur ordinateur, × 0.35 sur mobile sous l'équation).
- **Do** garder la bande Encre et le panneau de connexion en Encre sur Ivoire dans les deux thèmes.
- **Do** respecter `prefers-reduced-motion` : toutes les animations et transitions tombent à 0.01ms.

### Don't:
- **Don't** placer de surtitre, d'« eyebrow » ou de petite capitale espacée au-dessus d'un titre ou d'un montant.
- **Don't** utiliser de liseré latéral coloré (`border-left` épais) pour signaler un bloc ou un état.
- **Don't** mettre une section dans une carte (fond, bordure sur quatre côtés, ombre) : on sépare par des filets, on n'enferme pas.
- **Don't** ajouter une `box-shadow`. Le système est plat.
- **Don't** utiliser le double trait pour autre chose qu'un total.
- **Don't** écrire en Alerte ce qui n'est ni une erreur ni une hausse d'impôt.
- **Don't** utiliser de dégradés néon, halos, blobs ou 3D, d'autre mascotte que celle de l'accueil, ni d'imagerie administrative (Marianne, drapeau, bâtiments).
- **Don't** construire un hero texte et capture d'écran suivi de trois cartes à icône.
- **Don't** utiliser de pictogramme rempli ou de jeu d'icônes tiers : uniquement les pictogrammes au trait de la charte.
