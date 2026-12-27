import { type TaxParameters } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

import { type ExplanationSection } from "./explanation";

function pensionAllowanceCap({ pensions }: TaxParameters) {
  const { cap, retirementPensionCap }: { cap: number; retirementPensionCap?: number } = pensions;
  return retirementPensionCap ?? cap;
}

export const PENSION_EXPLANATIONS: ExplanationSection = {
  "1AS": (parameters) => [
    "Êtes-vous à la retraite ?",
    `Reportez le montant imposable indiqué par vos caisses. 10 % se retirent tout seuls, en général ${formatEuros(pensionAllowanceCap(parameters))} au plus pour le foyer.`,
  ],
  "1AT": [
    "Avez-vous touché votre retraite en une seule fois ?",
    "Un capital versé d'un coup peut être taxé à 7,5 %, si vous en avez fait la demande. Sinon, il va avec vos retraites.",
  ],
  "1AI": [
    "Avez-vous retiré l'argent de votre PER ?",
    "Par exemple pour acheter votre logement. Inscrivez ici la part qui correspond à vos versements ; les gains vont en 2TZ.",
  ],
  "1AZ": [
    "Touchez-vous une pension d'invalidité ?",
    "Celle de la Sécurité sociale est imposable. L'allocation aux adultes handicapés (AAH) ne l'est pas : ne l'inscrivez pas.",
  ],
  "1AO": [
    "Votre ex-conjoint vous verse-t-il une pension alimentaire ?",
    "Pour vous ou pour vos enfants, inscrivez le total reçu dans l'année. En garde alternée, celle des enfants n'est pas imposée.",
  ],
  "1AL": [
    "Touchez-vous une retraite d'un autre pays ?",
    "Cette ligne vaut si l'accord fiscal avec ce pays prévoit un crédit d'impôt : il évite de payer deux fois.",
  ],
  "1AM": [
    "Touchez-vous une retraite étrangère, imposée seulement en France ?",
    "Elle est traitée comme une retraite française, avec les mêmes 10 % en moins. Convertissez-la en euros.",
  ],
  notTaxable2025: [
    "Étiez-vous déjà à la retraite en 2025, sans impôt à payer ?",
    "Vous gardez alors l'abattement complet sur vos retraites. Votre avis d'impôt 2026 affiche zéro, ou moins de 61 €.",
  ],
  "1HK": ({ incomeYear }) => [
    `Votre pension alimentaire ou étrangère s'arrête-t-elle en ${incomeYear + 1} ?`,
    "Cochez pour que les impôts cessent de prélever des acomptes sur votre compte. Votre impôt de cette année ne change pas.",
  ],
  "1AW": [
    "Avez-vous vendu un logement en viager ?",
    "Seule une partie de la rente est imposée : 70 % si elle a commencé avant vos 50 ans, 30 % après 70 ans. Choisissez la colonne de votre âge à ce moment-là.",
  ],
  "1AR": [
    "Votre rente à vie vient-elle de l'étranger ?",
    "Même principe, pour un pays dont l'accord fiscal avec la France prévoit un crédit d'impôt.",
  ],
};
