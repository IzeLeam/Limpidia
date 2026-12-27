import { formatEuros } from "@/lib/format";

import { type ExplanationSection } from "./explanation";

export const RENTAL_EXPLANATIONS: ExplanationSection = {
  "4BE": ({ rental }) => [
    "Louez-vous un logement vide ?",
    `Additionnez les loyers de l'année, sans les charges : 30 % se retirent pour vos frais. Au-delà de ${formatEuros(rental.microCap)}, passez au régime réel. Un meublé ne va pas ici.`,
  ],
  "4BK": [
    "Le logement que vous louez est-il à l'étranger ?",
    "Inscrivez la part de ces loyers déjà comptée en 4BE, si l'accord fiscal avec le pays prévoit un crédit d'impôt.",
  ],
  "4EB": [
    "Vos loyers étrangers sont-ils imposés seulement dans l'autre pays ?",
    "La France ne les taxe pas, mais elle en tient compte pour fixer votre taux. Inscrivez-les en entier.",
  ],
  "4BA": [
    "Avez-vous rempli une déclaration 2044 pour vos loyers ?",
    "C'est le régime réel : travaux, intérêts d'emprunt et taxe foncière sont déduits. Reportez le bénéfice obtenu.",
  ],
  "4BL": [
    "Une partie de ce bénéfice vient-elle d'un logement à l'étranger ?",
    "Inscrivez cette part, déjà comptée en 4BA, si l'accord fiscal avec le pays prévoit un crédit d'impôt.",
  ],
  "4EA": [
    "Vos loyers étrangers sont-ils imposés seulement dans l'autre pays ?",
    "La France ne les taxe pas, mais elle en tient compte pour fixer votre taux. Inscrivez le bénéfice.",
  ],
  "4BB": [
    "Votre crédit immobilier coûte-t-il plus que vos loyers ne rapportent ?",
    "Cette perte, calculée sur la déclaration 2044, se retire de vos loyers, cette année puis pendant dix ans.",
  ],
  "4BC": ({ rental }) => [
    "Avez-vous fait de gros travaux dans un logement que vous louez ?",
    `S'ils dépassent vos loyers, la perte se retire de vos autres revenus, salaire compris, en principe jusqu'à ${formatEuros(rental.rentalLossCap)}. Elle sort de la déclaration 2044.`,
  ],
  "4BD": [
    "Vous reste-t-il des pertes de location des années passées ?",
    "Elles se retirent des loyers de cette année. Le montant est sur votre dernier avis d'impôt.",
  ],
  "4BN": ({ incomeYear }) => [
    `Avez-vous fini de louer ce logement en ${incomeYear + 1} ?`,
    "Cochez pour que les impôts cessent de prélever des acomptes sur vos loyers. Votre impôt de cette année ne change pas.",
  ],
  "0XX": [
    "Avez-vous reçu une grosse somme inhabituelle ?",
    "Prime de départ, rappel de salaire… Ici, elle ne vous fait pas basculer d'un coup dans une tranche plus haute. Ne la comptez pas aussi dans vos salaires.",
  ],
};
