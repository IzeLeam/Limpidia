import { formatEuros } from "@/lib/format";

import { type ExplanationSection } from "./explanation";

export const DEDUCTION_EXPLANATIONS: ExplanationSection = {
  "6DE": [
    "Avez-vous payé la CSG sur des loyers ou des placements l'an dernier ?",
    "Une partie se retire de vos revenus de cette année. Le montant est sur votre dernier avis d'impôt.",
  ],
  "6GI": ({ marriedChildAllowance }) => [
    "Un jugement d'avant 2006 vous fait-il verser une pension à un enfant majeur ?",
    `La somme est augmentée de 25 %, puis retirée de vos revenus, jusqu'à ${formatEuros(marriedChildAllowance)} par enfant.`,
  ],
  "6EL": ({ marriedChildAllowance }) => [
    "Aidez-vous un enfant majeur qui fait sa propre déclaration ?",
    `Loyer payé, virements, courses : la somme se retire de vos revenus, jusqu'à ${formatEuros(marriedChildAllowance)} par enfant. Il ne doit pas être rattaché à votre foyer.`,
  ],
  "6GP": [
    "Un jugement d'avant 2006 vous fait-il verser une pension à votre ex-conjoint ?",
    "Ou pour un enfant mineur. La somme est augmentée de 25 %, puis retirée de vos revenus.",
  ],
  "6GU": [
    "Versez-vous une pension à votre ex, ou aidez-vous un parent dans le besoin ?",
    "Additionnez vos virements de l'année : ils se retirent de vos revenus. Pour un enfant en garde alternée, rien n'est déductible.",
  ],
  "6DG": [
    "Êtes-vous propriétaire d'un monument historique ?",
    "Un manoir ou un hôtel particulier classé, par exemple. Une partie de son entretien se retire de vos revenus.",
  ],
  "6DD": [
    "Versez-vous à une retraite mutualiste du combattant ?",
    "Cette case réunit quelques dépenses rares, retirées de vos revenus. Si aucune ne vous dit rien, laissez à zéro.",
  ],
  "6RS": [
    "Avez-vous un ancien contrat de retraite, comme un PERP ou Préfon ?",
    "Vos versements se retirent de vos revenus, dans la limite du plafond de la case 6PS.",
  ],
  "6NS": [
    "Avez-vous versé de l'argent sur un plan d'épargne retraite (PER) ?",
    "Il se retire de vos revenus : dans la tranche à 30 %, 1 000 € versés font environ 300 € d'impôt en moins. Remplissez aussi le plafond, en 6PS.",
  ],
  "6PS": [
    "Avez-vous votre dernier avis d'impôt sous la main ?",
    "Cherchez « Plafond épargne retraite » : c'est le maximum que vous pouvez retirer de vos revenus. Sans ce chiffre, rien n'est déduit.",
  ],
  "6OS": [
    "Êtes-vous indépendant, avec un PER déduit de vos bénéfices ?",
    "Reportez ces versements. Ils ne sont pas déduits une seconde fois, mais ils réduisent votre plafond de l'an prochain.",
  ],
  "6QS": [
    "Votre employeur verse-t-il sur votre épargne retraite ?",
    "Reportez le montant indiqué par l'employeur. Il est déjà déduit de votre salaire, mais il réduit votre plafond de l'an prochain.",
  ],
  "6QW": [
    "Vous êtes-vous installé en France cette année, après trois ans à l'étranger ?",
    "Vous n'avez pas encore de plafond sur un avis d'impôt : vous pouvez alors déduire jusqu'à quatre fois celui de l'année.",
  ],
  "6QR": [
    "Avez-vous versé plus que votre plafond, alors que votre conjoint a de la marge ?",
    "Cochez pour utiliser ce qui reste du sien. C'est réservé aux couples mariés ou pacsés.",
  ],
};
