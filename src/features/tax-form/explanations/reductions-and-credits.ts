import { type TaxParameters } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

import { type Explanation, type ExplanationSection } from "./explanation";

const schoolingAnswer = (amount: number, incomeYear: number) =>
  amount
    ? `Comptez vos enfants concernés : ${formatEuros(amount)} d'impôt en moins pour chacun, la moitié en garde alternée. Aucun justificatif à envoyer.`
    : `Cette réduction n'existe plus pour les revenus ${incomeYear} : il n'y a rien à remplir.`;

/** Box 7UQ changes every year: gifts of the last quarter of 2025, then the castle of Chambord in 2026. */
function specialDonations({ donations75 }: TaxParameters): Explanation {
  const { chambord, yearEndCap }: { chambord?: number; yearEndCap?: number } = donations75;
  if (chambord)
    return [
      "Avez-vous donné pour restaurer le château de Chambord ?",
      `75 % sont retirés de votre impôt, jusqu'à ${formatEuros(chambord)} de dons.`,
    ];
  return [
    "Avez-vous donné aux Restos du cœur ou au Secours populaire en fin d'année ?",
    `Du 14 octobre au 31 décembre, ces dons relèvent le plafond à ${formatEuros(yearEndCap ?? 0)}. Ne les comptez pas aussi en 7UD.`,
  ];
}

export const REDUCTION_AND_CREDIT_EXPLANATIONS: ExplanationSection = {
  "7UD": ({ donations75 }) => [
    "Avez-vous donné aux Restos du cœur, au Secours populaire ou à la Croix-Rouge ?",
    `75 % sont retirés de votre impôt jusqu'à ${formatEuros(donations75.cap)} de dons, 66 % au-delà. Le total est sur les reçus fiscaux.`,
  ],
  "7VA": [
    "Avez-vous aidé des personnes en difficulté ailleurs en Europe ?",
    "Une association européenne du même type que les Restos du cœur donne le même avantage, si elle est reconnue par la France.",
  ],
  "7UQ": specialDonations,
  "7UF": [
    "Avez-vous donné pour la recherche, les animaux, la culture ou un club de sport ?",
    "66 % sont retirés de votre impôt, dans la limite de 20 % de votre revenu. Il faut un reçu fiscal ; le surplus se garde cinq ans.",
  ],
  "7VC": [
    "Avez-vous donné à une association ailleurs en Europe ?",
    "Même avantage qu'en France, 66 %, si elle est reconnue par la France.",
  ],
  "7UH": ({ reductions }) => [
    "Avez-vous cotisé à un parti politique ?",
    `66 % sont retirés de votre impôt, jusqu'à ${formatEuros(reductions.publicInterestDonations.politicalPartyCap)} versés par foyer.`,
  ],
  "7XS": [
    "Avez-vous fait de très gros dons les années passées ?",
    "La part qui dépassait 20 % de votre revenu n'est pas perdue : elle se garde cinq ans. Les montants sont sur votre dernier avis d'impôt.",
  ],
  "7AC": [
    "Êtes-vous syndiqué ?",
    "66 % de la cotisation vous reviennent, dans la limite de 1 % de votre salaire. Rien si vous avez choisi les frais réels.",
  ],
  "7DB": ({ credits }) => [
    "Avez-vous payé une femme de ménage, un jardinier ou des cours à la maison ?",
    `La moitié vous revient, même sans impôt à payer, jusqu'à ${formatEuros(credits.homeHelp.cap)} de dépenses, un peu plus avec des enfants ou après 65 ans. Le total est sur l'attestation du Cesu ou du prestataire.`,
  ],
  "7DR": [
    "Vous a-t-on aidé à payer cette personne ?",
    "APA, PCH, chèques Cesu offerts par votre employeur : cette part ne vous a rien coûté, elle se retire du calcul.",
  ],
  "7DL": ({ credits }) => [
    "Payez-vous une aide à domicile pour un parent âgé ?",
    `S'il a plus de 65 ans et touche l'APA, comptez-le ici : la limite de dépenses monte de ${formatEuros(credits.homeHelp.increase)}.`,
  ],
  "7DQ": ({ credits }) => [
    "Est-ce la première fois que vous embauchez quelqu'un chez vous ?",
    `La limite de dépenses monte à ${formatEuros(credits.homeHelp.firstYearCap)}. Il faut être l'employeur : passer par une entreprise ne compte pas.`,
  ],
  "7DG": ({ credits }) => [
    "Quelqu'un dans votre foyer a-t-il une carte d'invalidité ?",
    `La limite de dépenses pour l'aide à domicile monte à ${formatEuros(credits.homeHelp.disabilityCap)}.`,
  ],
  "7CD": ({ reductions }) => [
    "Vous ou votre conjoint vivez-vous en Ehpad ?",
    `25 % des frais de dépendance et d'hébergement sont retirés de votre impôt, jusqu'à ${formatEuros(reductions.nursingHome.cap)} de frais par personne.`,
  ],
  "7GA": ({ credits }) => [
    "Avez-vous payé une crèche, une nounou ou une garderie ?",
    `Pour un enfant de moins de 6 ans, une fois les aides de la CAF retirées. La moitié vous revient, jusqu'à ${formatEuros(credits.childcare.perChildCap)} de frais. Une garde chez vous va en 7DB.`,
  ],
  "7GE": ({ credits }) => [
    "Avez-vous payé la garde d'un petit en garde alternée ?",
    `La moitié de votre part vous revient, jusqu'à ${formatEuros(credits.childcare.sharedCustodyCap)} de frais par enfant, une fois les aides de la CAF retirées.`,
  ],
  "7EA": ({ incomeYear, reductions }) => [
    "Avez-vous un enfant au collège ?",
    schoolingAnswer(reductions.schooling.middleSchool, incomeYear),
  ],
  "7EC": ({ incomeYear, reductions }) => [
    "Avez-vous un enfant au lycée ?",
    schoolingAnswer(reductions.schooling.highSchool, incomeYear),
  ],
  "7EF": ({ incomeYear, reductions }) => [
    "Avez-vous un enfant à l'université, en BTS ou en école ?",
    schoolingAnswer(reductions.schooling.higherEducation, incomeYear),
  ],
  "7GZ": [
    "Avez-vous pris une assurance pour protéger un enfant handicapé ?",
    "Rente-survie ou épargne handicap : 25 % des primes versées sont retirés de votre impôt, dans une certaine limite.",
  ],
  "7WN": ({ reductions }) => [
    "Avez-vous versé une somme à votre ex-conjoint au moment du divorce ?",
    `C'est la prestation compensatoire. Payée en moins d'un an, elle retire 25 % de votre impôt, jusqu'à ${formatEuros(reductions.compensatoryAllowance.cap)} versés.`,
  ],
  "7WO": [
    "Combien le divorce vous demande-t-il de verser en tout ?",
    "Inscrivez le total fixé par le jugement ou la convention, même si vous n'avez pas encore tout payé.",
  ],
  "7WM": [
    "Versiez-vous une rente à votre ex, remplacée par une seule somme ?",
    "Inscrivez ici le capital fixé à la place de la rente.",
  ],
  "7WP": [
    "Aviez-vous commencé à verser cette somme l'an dernier ?",
    "Si vos paiements sont à cheval sur deux années, inscrivez ici ce qui restait à déclarer.",
  ],
  "7BK": [
    "Louez-vous votre logement moins cher, avec une convention de l'Anah ?",
    "C'est Loc'Avantages. Inscrivez les loyers bruts dans la colonne de votre convention : 15 à 65 % sont retirés de votre impôt.",
  ],
  "7AK": [
    "Avez-vous signé cette année une convention avec l'Anah ?",
    "Même principe que la ligne du dessus, pour les conventions enregistrées à partir du 1er janvier 2026.",
  ],
  "7WL": ({ credits }) => [
    "Habitez-vous près d'une usine classée à risque ?",
    `Si la préfecture vous impose des travaux de protection, 40 % vous reviennent, jusqu'à ${formatEuros(credits.riskPrevention.cap)} de dépenses sur plusieurs années.`,
  ],
  "7WR": [
    "Louez-vous un logement près d'une usine classée à risque ?",
    "Si la préfecture vous y impose des travaux de protection, 40 % vous reviennent.",
  ],
  otherReductions: [
    "Avez-vous une réduction d'impôt absente de cette page ?",
    "Un investissement Pinel, par exemple. Inscrivez la réduction elle-même, pas la dépense. Cette case est propre à Limpidia.",
  ],
  otherCredits: [
    "Avez-vous un crédit d'impôt absent de cette page ?",
    "Inscrivez le crédit lui-même, pas la dépense. Cette case est propre à Limpidia, elle n'existe pas sur la déclaration.",
  ],
};
