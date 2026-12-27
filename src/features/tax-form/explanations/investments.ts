import { type TaxParameters } from "@/features/tax-engine/parameters";
import { formatEuros } from "@/lib/format";

import { type ExplanationSection } from "./explanation";

const BANK_SLIP = "l'imprimé fiscal (IFU) envoyé par votre banque en début d'année";
const EARLIER_PAYMENTS = "versements faits avant le 27 septembre 2017";
const LATER_PAYMENTS = "versements faits depuis le 27 septembre 2017";

const lifeInsuranceAllowance = ({
  investmentIncome: { lifeInsuranceAllowance: allowance },
}: TaxParameters) => `${formatEuros(allowance)} (${formatEuros(allowance * 2)} en couple)`;

export const INVESTMENT_EXPLANATIONS: ExplanationSection = {
  "2DC": [
    "Avez-vous des actions qui vous versent des dividendes ?",
    `Le montant est sur ${BANK_SLIP}. Ceux d'un PEA n'y figurent pas : ils ne sont en général pas imposés.`,
  ],
  "2FU": [
    "Votre PEA contient-il des parts d'une entreprise non cotée ?",
    `Leurs dividendes sont imposés au-delà de 10 % de leur valeur. Le montant est sur ${BANK_SLIP}.`,
  ],
  "2TR": [
    "Votre banque vous a-t-elle versé des intérêts ?",
    "Compte à terme, livret ordinaire, obligations… Ne comptez pas le livret A, le LDDS ni le LEP : ils ne sont pas imposés.",
  ],
  "2TS": [
    "Votre société vous a-t-elle versé autre chose que des dividendes ?",
    `Une avance non remboursée ou un avantage personnel, par exemple. C'est rare : suivez ${BANK_SLIP}.`,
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
    `C'est rare. Dans ce cas, le montant est sur ${BANK_SLIP}.`,
  ],
  "2TZ": [
    "Avez-vous retiré l'argent de votre PER ?",
    "Ici, seulement les gains du plan. Ce que vous aviez versé va en 1AI.",
  ],
  "2DH": (parameters) => [
    "Avez-vous retiré de l'argent d'une assurance-vie de plus de 8 ans ?",
    `Inscrivez les gains des ${EARLIER_PAYMENTS}, si l'assureur a déjà retenu 7,5 %. Cette retenue vous est rendue sur les premiers ${lifeInsuranceAllowance(parameters)}.`,
  ],
  "2CH": (parameters) => [
    "Avez-vous retiré de l'argent d'une assurance-vie de plus de 8 ans ?",
    `Inscrivez les gains des ${EARLIER_PAYMENTS}, si rien n'a été retenu. Les premiers ${lifeInsuranceAllowance(parameters)} ne sont pas imposés.`,
  ],
  "2UU": [
    "Votre assureur indique-t-il un total de gains à répartir ?",
    `Reportez-le ici, pour les ${LATER_PAYMENTS}, puis partagez-le entre les cases 2VV et 2WW.`,
  ],
  "2VV": [
    "Avez-vous retiré de l'argent d'une assurance-vie de plus de 8 ans ?",
    `Inscrivez les gains des ${LATER_PAYMENTS}, taxés à 7,5 %. L'assureur indique la part qui va ici et celle qui va en 2WW.`,
  ],
  "2WW": [
    "Avez-vous versé plus de 150 000 € en assurance-vie ?",
    `Au-delà, les gains des ${LATER_PAYMENTS} sont taxés à 12,8 %. L'assureur indique la part qui va ici et celle qui va en 2VV.`,
  ],
  "2XX": [
    "Avez-vous retiré de l'argent d'une assurance-vie de moins de 8 ans ?",
    `Inscrivez les gains des ${EARLIER_PAYMENTS}, si l'assureur a déjà prélevé l'impôt. Vous ne le payez pas deux fois.`,
  ],
  "2YY": [
    "Avez-vous retiré de l'argent d'une assurance-vie de moins de 8 ans ?",
    `Inscrivez les gains des ${EARLIER_PAYMENTS}, si rien n'a été retenu : ils s'ajoutent à vos revenus.`,
  ],
  "2ZZ": [
    "Avez-vous retiré de l'argent d'une assurance-vie de moins de 8 ans ?",
    `Inscrivez les gains des ${LATER_PAYMENTS}, taxés à 12,8 %. Seuls les gains comptent, pas ce que vous aviez versé.`,
  ],
  "2VM": [
    "Avez-vous revendu un bon de capitalisation ?",
    `Inscrivez le gain lié aux ${EARLIER_PAYMENTS}, si l'impôt a déjà été prélevé.`,
  ],
  "2VN": [
    "Avez-vous revendu un bon de capitalisation ?",
    `Inscrivez le gain lié aux ${EARLIER_PAYMENTS}, si rien n'a été retenu : il s'ajoute à vos revenus.`,
  ],
  "2VO": [
    "Avez-vous revendu un bon de capitalisation ?",
    `Inscrivez le gain lié aux ${LATER_PAYMENTS}, pour la part taxée à 7,5 %. Elle est indiquée par l'assureur.`,
  ],
  "2VP": [
    "Avez-vous revendu un bon de capitalisation ?",
    `Inscrivez le gain lié aux ${LATER_PAYMENTS}, pour la part taxée à 12,8 %. Elle est indiquée par l'assureur.`,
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
    `C'est une avance sur votre impôt : elle en sera déduite. Le montant est sur ${BANK_SLIP}.`,
  ],
  "2BH": [
    "Votre banque a-t-elle déjà prélevé la CSG sur vos placements ?",
    `En général, oui : reportez la case 2BH de ${BANK_SLIP}. Si vous cochez 2OP, une partie de cette CSG se retire alors de vos revenus.`,
  ],
  "2CG": [
    "Votre banque a-t-elle déjà prélevé la CSG, sans droit à déduction ?",
    `Reportez la case 2CG de ${BANK_SLIP}. Vous ne paierez pas ces prélèvements deux fois.`,
  ],
  "2DF": [
    "Votre banque a-t-elle rempli une case 2DF ?",
    `Elle concerne d'autres revenus déjà soumis à la CSG. C'est rare : suivez ${BANK_SLIP}.`,
  ],
  "2DG": [
    "Votre banque a-t-elle rempli une case 2DG ?",
    `Ces revenus n'ont payé que le prélèvement de 7,5 %. C'est rare : suivez ${BANK_SLIP}.`,
  ],
  "2DI": [
    "Votre banque a-t-elle rempli une case 2DI ?",
    `Ces revenus doivent encore la CSG : elle s'ajoutera à ce que vous payez. C'est rare, suivez ${BANK_SLIP}.`,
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
    `Américaines, par exemple. L'impôt payé là-bas se déduit du vôtre : le montant est sur ${BANK_SLIP}.`,
  ],
  "2DM": [
    "Êtes-vous venu travailler en France après avoir vécu à l'étranger ?",
    "Pendant quelques années, la moitié de vos revenus de placements étrangers peut échapper à l'impôt. Inscrivez ici cette moitié.",
  ],
};
