// Ce que dit la mascotte sur une case : une situation vécue, puis ce que la case change et où trouver le chiffre.
// Une ligne de grille est expliquée une fois, sous le code de sa première case. Les montants viennent du millésime.
import { formatEuros } from "@/lib/format";

import { type getTaxParameters } from "./model";

export type Explanation = [familyStatus: string, answerText: string];

const IFU = "l'imprimé fiscal (IFU) envoyé par votre banque en début d'année";
const AV_AVANT = "versements faits avant le 27 septembre 2017";
const AV_DEPUIS = "versements faits depuis le 27 septembre 2017";

export function explanations(p: ReturnType<typeof getTaxParameters>): Record<string, Explanation> {
  const { credits, reductions, investmentIncome, rental, wages } = p;
  const donations = p.donations75 as { cap: number; chambord?: number; yearEndCap?: number };
  const pensionCap =
    ("retirementPensionCap" in p.pensions && p.pensions.retirementPensionCap) || p.pensions.cap;
  const abattementAV = `${formatEuros(investmentIncome.lifeInsuranceAllowance)} (${formatEuros(investmentIncome.lifeInsuranceAllowance * 2)} en couple)`;
  const schooling = (amount: number) =>
    amount
      ? `Comptez vos enfants concernés : ${formatEuros(amount)} d'impôt en moins pour chacun, la moitié en garde alternée. Aucun justificatif à envoyer.`
      : `Cette réduction n'existe plus pour les revenus ${p.incomeYear} : il n'y a rien à remplir.`;

  return {
    // État civil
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
    "0DN": [
      "Un enfant marié, pacsé ou déjà parent est-il rattaché à votre foyer ?",
      `Comptez toute sa petite famille : lui, son conjoint, leurs enfants. Chaque personne retire ${formatEuros(p.marriedChildAllowance)} de votre revenu.`,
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
    "0AL": [
      "Vivez-vous seul, après avoir élevé seul un enfant aujourd'hui parti ?",
      `Il faut l'avoir élevé seul pendant au moins cinq ans. Vous gagnez une demi-part, soit ${formatEuros(p.halfShareCapBoxL)} d'impôt en moins au plus.`,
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

    // Salaires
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
    "1GH": [
      "Avez-vous fait des heures supplémentaires ou revendu des jours de RTT ?",
      `Jusqu'à ${formatEuros(wages.exemptOvertime)}, elles ne sont pas imposées. Le montant est sur la fiche de paie de décembre.`,
    ],
    "1PB": [
      "Vos clients vous laissent-ils des pourboires ?",
      "Serveur, coiffeur, livreur… Ils ne sont pas imposés si votre salaire reste modeste. Inscrivez ici cette part exonérée.",
    ],
    "1AD": [
      "Votre employeur vous a-t-il versé une prime de partage de la valeur ?",
      `C'est l'ancienne « prime Macron ». Sous conditions, elle n'est pas imposée jusqu'à ${formatEuros(wages.exemptValueSharingBonus)}. Elle est sur votre fiche de paie.`,
    ],
    "1AV": [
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

    // Pensions et rentes
    "1AS": [
      "Êtes-vous à la retraite ?",
      `Reportez le montant imposable indiqué par vos caisses. 10 % se retirent tout seuls, en général ${formatEuros(pensionCap)} au plus pour le foyer.`,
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
    "1HK": [
      `Votre pension alimentaire ou étrangère s'arrête-t-elle en ${p.incomeYear + 1} ?`,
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

    // Placements
    "2DC": [
      "Avez-vous des actions qui vous versent des dividendes ?",
      `Le montant est sur ${IFU}. Ceux d'un PEA n'y figurent pas : ils ne sont en général pas imposés.`,
    ],
    "2FU": [
      "Votre PEA contient-il des parts d'une entreprise non cotée ?",
      `Leurs dividendes sont imposés au-delà de 10 % de leur valeur. Le montant est sur ${IFU}.`,
    ],
    "2TR": [
      "Votre banque vous a-t-elle versé des intérêts ?",
      "Compte à terme, livret ordinaire, obligations… Ne comptez pas le livret A, le LDDS ni le LEP : ils ne sont pas imposés.",
    ],
    "2TS": [
      "Votre société vous a-t-elle versé autre chose que des dividendes ?",
      `Une avance non remboursée ou un avantage personnel, par exemple. C'est rare : suivez ${IFU}.`,
    ],
    "2GO": [
      "Avez-vous une société dans un pays où l'impôt est très faible ?",
      "Ses bénéfices sont imposés en France, augmentés de 25 %. Rare : si vous n'êtes pas sûr, c'est sans doute non.",
    ],
    "2TT": [
      "Avez-vous prêté de l'argent à une entreprise sur internet ?",
      "Sur un site de financement participatif, par exemple. Inscrivez les intérêts reçus, indiqués par le site.",
    ],
    "2TU": [
      "Un prêt fait sur internet ne vous a-t-il jamais été remboursé ?",
      "Inscrivez les pertes restantes, année par année. Elles se retireront des intérêts de vos prochains prêts, pendant cinq ans.",
    ],
    "2TQ": [
      "Votre PEA-PME contient-il des obligations remboursables en actions ?",
      `C'est rare. Dans ce cas, le montant est sur ${IFU}.`,
    ],
    "2TZ": [
      "Avez-vous retiré l'argent de votre PER ?",
      "Ici, seulement les gains du plan. Ce que vous aviez versé va en 1AI.",
    ],
    "2DH": [
      "Avez-vous retiré de l'argent d'une assurance-vie de plus de 8 ans ?",
      `Inscrivez les gains des ${AV_AVANT}, si l'assureur a déjà retenu 7,5 %. Cette retenue vous est rendue sur les premiers ${abattementAV}.`,
    ],
    "2CH": [
      "Avez-vous retiré de l'argent d'une assurance-vie de plus de 8 ans ?",
      `Inscrivez les gains des ${AV_AVANT}, si rien n'a été retenu. Les premiers ${abattementAV} ne sont pas imposés.`,
    ],
    "2UU": [
      "Votre assureur indique-t-il un total de gains à répartir ?",
      `Reportez-le ici, pour les ${AV_DEPUIS}, puis partagez-le entre les cases 2VV et 2WW.`,
    ],
    "2VV": [
      "Avez-vous retiré de l'argent d'une assurance-vie de plus de 8 ans ?",
      `Inscrivez les gains des ${AV_DEPUIS}, taxés à 7,5 %. L'assureur indique la part qui va ici et celle qui va en 2WW.`,
    ],
    "2WW": [
      "Avez-vous versé plus de 150 000 € en assurance-vie ?",
      `Au-delà, les gains des ${AV_DEPUIS} sont taxés à 12,8 %. L'assureur indique la part qui va ici et celle qui va en 2VV.`,
    ],
    "2XX": [
      "Avez-vous retiré de l'argent d'une assurance-vie de moins de 8 ans ?",
      `Inscrivez les gains des ${AV_AVANT}, si l'assureur a déjà prélevé l'impôt. Vous ne le payez pas deux fois.`,
    ],
    "2YY": [
      "Avez-vous retiré de l'argent d'une assurance-vie de moins de 8 ans ?",
      `Inscrivez les gains des ${AV_AVANT}, si rien n'a été retenu : ils s'ajoutent à vos revenus.`,
    ],
    "2ZZ": [
      "Avez-vous retiré de l'argent d'une assurance-vie de moins de 8 ans ?",
      `Inscrivez les gains des ${AV_DEPUIS}, taxés à 12,8 %. Seuls les gains comptent, pas ce que vous aviez versé.`,
    ],
    "2VM": [
      "Avez-vous revendu un bon de capitalisation ?",
      `Inscrivez le gain lié aux ${AV_AVANT}, si l'impôt a déjà été prélevé.`,
    ],
    "2VN": [
      "Avez-vous revendu un bon de capitalisation ?",
      `Inscrivez le gain lié aux ${AV_AVANT}, si rien n'a été retenu : il s'ajoute à vos revenus.`,
    ],
    "2VO": [
      "Avez-vous revendu un bon de capitalisation ?",
      `Inscrivez le gain lié aux ${AV_DEPUIS}, pour la part taxée à 7,5 %. Elle est indiquée par l'assureur.`,
    ],
    "2VP": [
      "Avez-vous revendu un bon de capitalisation ?",
      `Inscrivez le gain lié aux ${AV_DEPUIS}, pour la part taxée à 12,8 %. Elle est indiquée par l'assureur.`,
    ],
    "2VQ": [
      "Avez-vous perdu de l'argent en revendant un bon de capitalisation ?",
      "Inscrivez les pertes des années passées. Elles ne changent pas l'impôt calculé ici : elles servent à en garder la trace.",
    ],
    "3VG": [
      "Avez-vous vendu des actions plus cher que vous ne les aviez achetées ?",
      "Inscrivez le gain, une fois retirées vos pertes de l'année et des précédentes. Les ventes faites dans un PEA ne comptent pas.",
    ],
    "3VH": [
      "Avez-vous vendu des actions à perte cette année ?",
      "Inscrivez la perte, une fois vos gains retirés. Elle ne baisse pas l'impôt de cette année, mais se retirera de vos gains pendant dix ans.",
    ],
    "2OP": [
      "Payez-vous peu d'impôt, voire pas du tout ?",
      "Vos placements sont taxés d'office à 12,8 %. Cochez pour les taxer comme vos autres revenus, tous à la fois. Le relevé vous dit lequel des deux coûte le moins.",
    ],
    "2CK": [
      "Votre banque a-t-elle déjà retenu 12,8 % sur vos intérêts ou vos dividendes ?",
      `C'est une avance sur votre impôt : elle en sera déduite. Le montant est sur ${IFU}.`,
    ],
    "2BH": [
      "Votre banque a-t-elle déjà prélevé la CSG sur vos placements ?",
      `En général, oui : reportez la case 2BH de ${IFU}. Si vous cochez 2OP, une partie de cette CSG se retire alors de vos revenus.`,
    ],
    "2CG": [
      "Votre banque a-t-elle déjà prélevé la CSG, sans droit à déduction ?",
      `Reportez la case 2CG de ${IFU}. Vous ne paierez pas ces prélèvements deux fois.`,
    ],
    "2DF": [
      "Votre banque a-t-elle rempli une case 2DF ?",
      `Elle concerne d'autres revenus déjà soumis à la CSG. C'est rare : suivez ${IFU}.`,
    ],
    "2DG": [
      "Votre banque a-t-elle rempli une case 2DG ?",
      `Ces revenus n'ont payé que le prélèvement de 7,5 %. C'est rare : suivez ${IFU}.`,
    ],
    "2DI": [
      "Votre banque a-t-elle rempli une case 2DI ?",
      `Ces revenus doivent encore la CSG : elle s'ajoutera à ce que vous payez. C'est rare, suivez ${IFU}.`,
    ],
    "2CA": [
      "Payez-vous des droits de garde pour vos actions ?",
      "Ces frais de banque se déduisent seulement si vous cochez la case 2OP.",
    ],
    "2AA": [
      "Vos placements vous ont-ils fait perdre de l'argent les années passées ?",
      "Cette perte se retire de vos revenus de placement pendant six ans, seulement avec la case 2OP. Elle est sur votre dernier avis d'impôt.",
    ],
    "2AB": [
      "Avez-vous des actions étrangères, déjà taxées dans leur pays ?",
      `Américaines, par exemple. L'impôt payé là-bas se déduit du vôtre : le montant est sur ${IFU}.`,
    ],
    "2DM": [
      "Êtes-vous venu travailler en France après avoir vécu à l'étranger ?",
      "Pendant quelques années, la moitié de vos revenus de placements étrangers peut échapper à l'impôt. Inscrivez ici cette moitié.",
    ],

    // Revenus fonciers
    "4BE": [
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
    "4BC": [
      "Avez-vous fait de gros travaux dans un logement que vous louez ?",
      `S'ils dépassent vos loyers, la perte se retire de vos autres revenus, salaire compris, en principe jusqu'à ${formatEuros(rental.rentalLossCap)}. Elle sort de la déclaration 2044.`,
    ],
    "4BD": [
      "Vous reste-t-il des pertes de location des années passées ?",
      "Elles se retirent des loyers de cette année. Le montant est sur votre dernier avis d'impôt.",
    ],
    "4BN": [
      `Avez-vous fini de louer ce logement en ${p.incomeYear + 1} ?`,
      "Cochez pour que les impôts cessent de prélever des acomptes sur vos loyers. Votre impôt de cette année ne change pas.",
    ],
    "0XX": [
      "Avez-vous reçu une grosse somme inhabituelle ?",
      "Prime de départ, rappel de salaire… Ici, elle ne vous fait pas basculer d'un coup dans une tranche plus haute. Ne la comptez pas aussi dans vos salaires.",
    ],

    // Charges déductibles
    "6DE": [
      "Avez-vous payé la CSG sur des loyers ou des placements l'an dernier ?",
      "Une partie se retire de vos revenus de cette année. Le montant est sur votre dernier avis d'impôt.",
    ],
    "6GI": [
      "Un jugement d'avant 2006 vous fait-il verser une pension à un enfant majeur ?",
      `La somme est augmentée de 25 %, puis retirée de vos revenus, jusqu'à ${formatEuros(p.marriedChildAllowance)} par enfant.`,
    ],
    "6EL": [
      "Aidez-vous un enfant majeur qui fait sa propre déclaration ?",
      `Loyer payé, virements, courses : la somme se retire de vos revenus, jusqu'à ${formatEuros(p.marriedChildAllowance)} par enfant. Il ne doit pas être rattaché à votre foyer.`,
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

    // Réductions et crédits
    "7UD": [
      "Avez-vous donné aux Restos du cœur, au Secours populaire ou à la Croix-Rouge ?",
      `75 % sont retirés de votre impôt jusqu'à ${formatEuros(donations.cap)} de dons, 66 % au-delà. Le total est sur les reçus fiscaux.`,
    ],
    "7VA": [
      "Avez-vous aidé des personnes en difficulté ailleurs en Europe ?",
      "Une association européenne du même type que les Restos du cœur donne le même avantage, si elle est reconnue par la France.",
    ],
    "7UQ":
      "chambord" in donations
        ? [
            "Avez-vous donné pour restaurer le château de Chambord ?",
            `75 % sont retirés de votre impôt, jusqu'à ${formatEuros(donations.chambord ?? 0)} de dons.`,
          ]
        : [
            "Avez-vous donné aux Restos du cœur ou au Secours populaire en fin d'année ?",
            `Du 14 octobre au 31 décembre, ces dons relèvent le plafond à ${formatEuros(donations.yearEndCap ?? 0)}. Ne les comptez pas aussi en 7UD.`,
          ],
    "7UF": [
      "Avez-vous donné pour la recherche, les animaux, la culture ou un club de sport ?",
      "66 % sont retirés de votre impôt, dans la limite de 20 % de votre revenu. Il faut un reçu fiscal ; le surplus se garde cinq ans.",
    ],
    "7VC": [
      "Avez-vous donné à une association ailleurs en Europe ?",
      "Même avantage qu'en France, 66 %, si elle est reconnue par la France.",
    ],
    "7UH": [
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
    "7DB": [
      "Avez-vous payé une femme de ménage, un jardinier ou des cours à la maison ?",
      `La moitié vous revient, même sans impôt à payer, jusqu'à ${formatEuros(credits.homeHelp.cap)} de dépenses, un peu plus avec des enfants ou après 65 ans. Le total est sur l'attestation du Cesu ou du prestataire.`,
    ],
    "7DR": [
      "Vous a-t-on aidé à payer cette personne ?",
      "APA, PCH, chèques Cesu offerts par votre employeur : cette part ne vous a rien coûté, elle se retire du calcul.",
    ],
    "7DL": [
      "Payez-vous une aide à domicile pour un parent âgé ?",
      `S'il a plus de 65 ans et touche l'APA, comptez-le ici : la limite de dépenses monte de ${formatEuros(credits.homeHelp.increase)}.`,
    ],
    "7DQ": [
      "Est-ce la première fois que vous embauchez quelqu'un chez vous ?",
      `La limite de dépenses monte à ${formatEuros(credits.homeHelp.firstYearCap)}. Il faut être l'employeur : passer par une entreprise ne compte pas.`,
    ],
    "7DG": [
      "Quelqu'un dans votre foyer a-t-il une carte d'invalidité ?",
      `La limite de dépenses pour l'aide à domicile monte à ${formatEuros(credits.homeHelp.disabilityCap)}.`,
    ],
    "7CD": [
      "Vous ou votre conjoint vivez-vous en Ehpad ?",
      `25 % des frais de dépendance et d'hébergement sont retirés de votre impôt, jusqu'à ${formatEuros(reductions.nursingHome.cap)} de frais par personne.`,
    ],
    "7GA": [
      "Avez-vous payé une crèche, une nounou ou une garderie ?",
      `Pour un enfant de moins de 6 ans, une fois les aides de la CAF retirées. La moitié vous revient, jusqu'à ${formatEuros(credits.childcare.perChildCap)} de frais. Une garde chez vous va en 7DB.`,
    ],
    "7GE": [
      "Avez-vous payé la garde d'un petit en garde alternée ?",
      `La moitié de votre part vous revient, jusqu'à ${formatEuros(credits.childcare.sharedCustodyCap)} de frais par enfant, une fois les aides de la CAF retirées.`,
    ],
    "7EA": ["Avez-vous un enfant au collège ?", schooling(reductions.schooling.middleSchool)],
    "7EC": ["Avez-vous un enfant au lycée ?", schooling(reductions.schooling.highSchool)],
    "7EF": [
      "Avez-vous un enfant à l'université, en BTS ou en école ?",
      schooling(reductions.schooling.higherEducation),
    ],
    "7GZ": [
      "Avez-vous pris une assurance pour protéger un enfant handicapé ?",
      "Rente-survie ou épargne handicap : 25 % des primes versées sont retirés de votre impôt, dans une certaine limite.",
    ],
    "7WN": [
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
    "7WL": [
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

    // Divers
    "8TI": [
      "Avez-vous des revenus imposés seulement à l'étranger ?",
      "Hors salaires et retraites. La France ne les taxe pas, mais elle en tient compte pour fixer votre taux.",
    ],
    "8TK": [
      "Avez-vous des revenus étrangers, avec un crédit d'impôt en France ?",
      "C'est le total des salaires, retraites et loyers concernés, déjà inscrits plus haut. Laissez vide : nous le reportons pour vous, l'administration l'exige.",
    ],
    "8UT": [
      "Avez-vous un gain dont l'impôt est reporté à plus tard ?",
      "Par exemple après l'apport de vos actions à votre société. Reportez son total ; il ne change pas l'impôt de cette année.",
    ],
    "8TF": [
      "Devez-vous rendre une réduction d'impôt déjà reçue ?",
      "Par exemple si vous avez revendu trop tôt un logement acheté avec un avantage. Cette somme s'ajoute à votre impôt.",
    ],
    "8HV": [
      "Votre impôt est-il déjà prélevé chaque mois sur votre salaire ?",
      "Reportez le cumul annuel « impôt prélevé à la source » de la fiche de paie de décembre. Pour votre conjoint, c'est la case 8IV.",
    ],
    "8HW": [
      "Les impôts prélèvent-ils des acomptes sur votre compte ?",
      "Pour des loyers ou une pension alimentaire, par exemple. Additionnez la part « impôt sur le revenu » : elle est dans votre espace sur impots.gouv.fr.",
    ],
    "8HX": [
      "Les impôts prélèvent-ils des acomptes sur votre compte pour vos loyers ?",
      "Additionnez la part « prélèvements sociaux » de l'année. Elle est dans votre espace sur impots.gouv.fr.",
    ],
    "8HY": [
      "Les impôts vous ont-ils déjà rendu une partie de l'impôt prélevé ?",
      "Après une réclamation, par exemple. Inscrivez la somme rendue, pour ne pas la compter deux fois.",
    ],
    "8HZ": [
      "Vous a-t-on déjà remboursé une partie de ces acomptes ?",
      "Inscrivez la somme rendue, pour ne pas la compter deux fois.",
    ],
    "8EA": [
      "Avez-vous reçu un virement des impôts en janvier ?",
      "C'est une avance sur vos crédits d'impôt, pour l'aide à domicile ou la garde d'enfants par exemple. Elle se retire du remboursement de l'été.",
    ],
  };
}
