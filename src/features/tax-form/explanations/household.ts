import { formatEuros } from "@/lib/format";

import { type ExplanationSection } from "./explanation";

export const HOUSEHOLD_EXPLANATIONS: ExplanationSection = {
  familyStatus: [
    "Étiez-vous marié, pacsé ou seul cette année ?",
    "En couple sans mariage ni pacs, choisissez « Célibataire » : pour les impôts, chacun fait sa propre déclaration.",
  ],
  residence: [
    "Habitez-vous en métropole ou outre-mer ?",
    "En Guadeloupe, en Martinique, à La Réunion, en Guyane ou à Mayotte, l'impôt baisse de 30 ou 40 %, jusqu'à un plafond.",
  ],
  "0DA": [
    "Avez-vous 65 ans ou plus ?",
    "Votre année de naissance donne droit à un abattement si vos revenus sont modestes. Plus jeune, vous pouvez laisser vide.",
  ],
  "0BT": [
    "Élevez-vous vos enfants sans autre adulte à la maison ?",
    "Séparé, divorcé ou jamais marié : vous gagnez jusqu'à une demi-part, donc moins d'impôt. Si vous vivez en couple, même sans être marié, ne cochez pas.",
  ],
  "0CF": [
    "Avez-vous des enfants de moins de 18 ans ?",
    "Comptez aussi le bébé né dans l'année, et un enfant handicapé quel que soit son âge. En garde alternée, c'est la case 0CH.",
  ],
  "0CG": [
    "L'un de ces enfants a-t-il une carte d'invalidité ?",
    "Par exemple la carte mobilité inclusion « invalidité ». Comptez-le ici en plus de la case 0CF : il ajoute une demi-part.",
  ],
  "0CH": [
    "Vos enfants vivent-ils une semaine chez vous, une semaine chez l'autre parent ?",
    "C'est la garde alternée : l'avantage est partagé entre les deux parents. Ne les comptez pas aussi en 0CF.",
  ],
  "0CI": [
    "L'un de vos enfants en garde alternée a-t-il une carte d'invalidité ?",
    "Comptez-le ici en plus de la case 0CH : il ajoute un quart de part.",
  ],
  "0CR": [
    "Un proche invalide habite-t-il chez vous ?",
    "Par exemple votre mère, si elle a la carte d'invalidité. Elle augmente vos parts, et ses revenus s'ajoutent aux vôtres.",
  ],
  "0DJ": [
    "Avez-vous un enfant majeur, par exemple étudiant ?",
    "Il peut rester sur votre déclaration jusqu'à 21 ans, ou 25 ans s'il fait des études. Ses revenus s'ajoutent alors aux vôtres.",
  ],
  "0DN": ({ marriedChildAllowance }) => [
    "Un enfant marié, pacsé ou déjà parent est-il rattaché à votre foyer ?",
    `Comptez toute sa petite famille : lui, son conjoint, leurs enfants. Chaque personne retire ${formatEuros(marriedChildAllowance)} de votre revenu.`,
  ],
  "0F0": [
    "Quand vos enfants sont-ils nés ?",
    "Indiquez l'année de chacun. Elle ne change pas notre calcul, mais la déclaration la demande.",
  ],
  "0G0": [
    "Quand est né l'enfant qui a une carte d'invalidité ?",
    "Indiquez son année, déjà donnée plus haut. Elle ne change pas notre calcul, mais la déclaration la demande.",
  ],
  "0H1": [
    "Quand sont nés vos enfants en garde alternée ?",
    "Indiquez l'année de chacun. Elle ne change pas notre calcul, mais la déclaration la demande.",
  ],
  "0I1": [
    "Quand est né l'enfant en garde alternée qui a une carte d'invalidité ?",
    "Indiquez son année, déjà donnée plus haut. Elle ne change pas notre calcul, mais la déclaration la demande.",
  ],
  "0R0": [
    "Quand est né le proche invalide qui vit chez vous ?",
    "Indiquez son année. Elle ne change pas notre calcul, mais la déclaration la demande.",
  ],
  "0AL": ({ halfShareCapBoxL }) => [
    "Vivez-vous seul, après avoir élevé seul un enfant aujourd'hui parti ?",
    `Il faut l'avoir élevé seul pendant au moins cinq ans. Vous gagnez une demi-part, soit ${formatEuros(halfShareCapBoxL)} d'impôt en moins au plus.`,
  ],
  "0AN": [
    "Viviez-vous avec quelqu'un au 1er janvier ?",
    "En concubinage, par exemple. L'avantage de la case L tombe alors : il est réservé aux personnes qui vivent seules.",
  ],
  "0AP": [
    "Avez-vous une carte d'invalidité, ou une pension d'accident du travail ?",
    "Avec la carte « invalidité » ou une pension d'au moins 40 %, vous gagnez une demi-part.",
  ],
  "0AF": [
    "Votre conjoint a-t-il une carte d'invalidité, ou une pension d'accident du travail ?",
    "Avec la carte « invalidité » ou une pension d'au moins 40 %, votre foyer gagne une demi-part.",
  ],
  "0AW": [
    "Avez-vous plus de 74 ans et la carte du combattant ?",
    "Si vous vivez seul, vous gagnez une demi-part. La veuve ou le veuf d'un ancien combattant peut aussi y avoir droit.",
  ],
  "0AS": [
    "L'un de vous deux a-t-il plus de 74 ans et la carte du combattant ?",
    "Votre couple gagne une demi-part.",
  ],
  "0AG": [
    "Touchez-vous une pension de veuve de guerre ?",
    "Elle vous donne une demi-part de plus.",
  ],
};
