import { formatEuros } from "@/lib/format";

import { type ExplanationSection } from "./explanation";

export const WAGE_EXPLANATIONS: ExplanationSection = {
  "1AJ": [
    "Avez-vous été salarié cette année ?",
    "Reportez le cumul annuel « net imposable » de la fiche de paie de décembre. Ajoutez les arrêts maladie payés par la Sécurité sociale. Les 10 % de frais se retirent tout seuls.",
  ],
  "1AA": [
    "Des particuliers vous paient-ils, pour du ménage ou de la garde d'enfants ?",
    "Mettez ici, et non en 1AJ, les salaires reçus en Cesu ou par Pajemploi.",
  ],
  "1GA": [
    "Êtes-vous assistante maternelle, famille d'accueil ou journaliste ?",
    "Votre métier a droit à un abattement spécial. Inscrivez ici son montant, après l'avoir déjà retiré de votre salaire en 1AJ.",
  ],
  "1GH": ({ wages }) => [
    "Avez-vous fait des heures supplémentaires ou revendu des jours de RTT ?",
    `Jusqu'à ${formatEuros(wages.exemptOvertime)}, elles ne sont pas imposées. Le montant est sur la fiche de paie de décembre.`,
  ],
  "1PB": [
    "Vos clients vous laissent-ils des pourboires ?",
    "Serveur, coiffeur, livreur… Ils ne sont pas imposés si votre salaire reste modeste. Inscrivez ici cette part exonérée.",
  ],
  "1AD": ({ wages }) => [
    "Votre employeur vous a-t-il versé une prime de partage de la valeur ?",
    `C'est l'ancienne « prime Macron ». Sous conditions, elle n'est pas imposée jusqu'à ${formatEuros(wages.exemptValueSharingBonus)}. Elle est sur votre fiche de paie.`,
  ],
  "1AV": ({ wages }) => [
    "Votre entreprise a-t-elle un accord d'intéressement ou de participation ?",
    `La prime de partage de la valeur est alors exonérée jusqu'à ${formatEuros(wages.exemptValueSharingBonus * 2)}, au lieu de ${formatEuros(wages.exemptValueSharingBonus)}.`,
  ],
  "1GF": [
    "Avez-vous publié un livre, un article ou de la musique ?",
    "Inscrivez les droits d'auteur versés par votre éditeur. Certaines primes de chercheurs fonctionnaires vont aussi ici.",
  ],
  "1AP": [
    "Avez-vous été au chômage cette année ?",
    "Inscrivez les allocations reçues : le total imposable est dans votre espace France Travail. La préretraite va aussi ici.",
  ],
  "1AK": [
    "Vos trajets et vos repas de travail vous coûtent-ils cher ?",
    "Si vos frais dépassent 10 % de votre salaire, par exemple avec un long trajet en voiture, inscrivez leur total ici. Gardez les justificatifs.",
  ],
  "1AF": [
    "Avez-vous travaillé à l'étranger tout en habitant en France ?",
    "Cette ligne vaut pour les pays dont l'accord fiscal avec la France prévoit un crédit d'impôt : il évite de payer deux fois.",
  ],
  "1AG": [
    "Êtes-vous payé par un employeur étranger, mais imposé en France ?",
    "C'est le cas de certains frontaliers, qui travaillent en Suisse et rentrent chaque soir. Convertissez le salaire en euros.",
  ],
  otherIncome: [
    "Un de vos revenus ne trouve sa place nulle part ?",
    "Inscrivez son montant net imposable pour l'estimation. Cette case est propre à Limpidia, elle n'existe pas sur la déclaration.",
  ],
};
